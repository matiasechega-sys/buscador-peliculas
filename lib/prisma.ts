import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

// Desde Prisma 7, PrismaClient ya no trae un query engine propio: hay
// que pasarle un "driver adapter" explícito que sepa hablar con la
// base. Usamos @prisma/adapter-pg (node-postgres) contra el mismo
// DATABASE_URL que ya usa `prisma migrate`.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// En desarrollo, Next.js recarga los módulos con cada cambio (HMR), lo
// que recrearía el PrismaClient -y sus conexiones- en cada guardado.
// Lo guardamos en un global para reusar la misma instancia entre reloads.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
