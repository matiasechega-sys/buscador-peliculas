import "server-only";
import bcrypt from "bcryptjs";

// Costo del hash de bcrypt. 12 es un buen default en 2026: suficientemente
// caro para dificultar ataques de fuerza bruta offline, sin volver lenta
// la experiencia de login en un server normal.
const BCRYPT_COST = 12;

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_COST);
}

export async function verifyPassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}

// Hash "señuelo" precalculado (no corresponde a ninguna contraseña real).
// Lo usamos en el login cuando el email no existe, para seguir corriendo
// bcrypt.compare igual y así tardar lo mismo que un login con email
// válido y contraseña incorrecta. Sin esto, un atacante podría medir el
// tiempo de respuesta para averiguar qué emails están registrados.
export const DUMMY_PASSWORD_HASH =
  "$2b$12$NPGf6o9t3sqQm6KwQTC0OOZZShBcViW9rXa6xx1tLTty4bYI0ZKQm";
