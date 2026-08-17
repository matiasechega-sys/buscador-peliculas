"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";

// El id de TMDB es el único dato que realmente importa para la lógica
// (qué película es). El resto (título, poster, etc.) es solo la "foto"
// que se muestra en /favoritos, así que la validamos por forma/tamaño
// pero no la tratamos como sensible.
const FavoriteInputSchema = z.object({
  tmdbId: z.number().int().positive(),
  title: z.string().trim().min(1).max(500),
  posterPath: z.string().max(500).nullable().optional(),
  releaseDate: z.string().max(20).nullable().optional(),
  voteAverage: z.number().nullable().optional(),
});

export type FavoriteInput = z.infer<typeof FavoriteInputSchema>;

export async function addFavorite(input: FavoriteInput): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Tenés que iniciar sesión para guardar favoritos.");
  }

  const data = FavoriteInputSchema.parse(input);

  // upsert (en vez de create) para que marcar como favorita una
  // película que ya lo era no rompa por la restricción única, y para
  // no perder una carrera si el usuario hace doble click.
  await prisma.favorite.upsert({
    where: {
      userId_tmdbId: { userId: user.id, tmdbId: data.tmdbId },
    },
    create: { ...data, userId: user.id },
    update: {},
  });

  revalidatePath("/favoritos");
}

export async function removeFavorite(tmdbId: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Tenés que iniciar sesión para guardar favoritos.");
  }

  // El `where` incluye userId: aunque alguien mande un tmdbId ajeno a
  // mano, solo puede borrar sus propios favoritos, nunca los de otro
  // usuario (identidad siempre sale de la sesión, no del cliente).
  await prisma.favorite.deleteMany({
    where: { userId: user.id, tmdbId },
  });

  revalidatePath("/favoritos");
}
