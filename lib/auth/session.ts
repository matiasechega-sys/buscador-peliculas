import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 días

// Guardamos en la cookie un token aleatorio "opaco" (no un JWT). En la
// base de datos no guardamos ese token tal cual, sino su hash SHA-256:
// así, si alguna vez se filtra la base, esos valores no alcanzan para
// secuestrar una sesión (haría falta el token original, que solo vive
// en la cookie del navegador del usuario).
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

// Crea la sesión en la base y setea la cookie httpOnly correspondiente.
// Debe llamarse desde una Server Action o Route Handler (no desde un
// Server Component), que es donde Next permite escribir cookies.
export async function createSession(userId: string): Promise<void> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true, // JS del navegador no puede leerla (mitiga robo vía XSS)
    secure: process.env.NODE_ENV === "production", // en dev (http) la dejamos pasar
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

// Borra la sesión actual tanto de la base (revocación real) como la
// cookie del navegador.
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    // No hace falta chequear que exista: si ya no está, no pasa nada.
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }

  cookieStore.delete(SESSION_COOKIE);
}

// Data Access Layer: valida la sesión contra la base de datos y
// devuelve el usuario autenticado (o null). Usamos React `cache` para
// que, dentro de un mismo render, múltiples llamadas a getCurrentUser()
// reusen el mismo resultado en vez de repetir la consulta.
export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      expiresAt: true,
      user: { select: { id: true, email: true } },
    },
  });

  if (!session || session.expiresAt < new Date()) {
    return null;
  }

  // DTO explícito: nunca devolvemos el registro completo de Prisma
  // (que podría incluir passwordHash si alguien agrega un campo más
  // adelante y olvida el `select`). Solo lo mínimo que la UI necesita.
  return { id: session.user.id, email: session.user.email };
});
