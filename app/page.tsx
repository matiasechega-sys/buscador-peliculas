import type { Metadata } from "next";
import SearchExperience from "@/components/SearchExperience";
import RecommendedSection from "@/components/RecommendedSection";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getRecommendedMovies } from "@/lib/tmdb";

export const metadata: Metadata = {
  // Sin "title" acá: la home usa el `default` que ya define el layout
  // raíz, para no duplicarlo con el `template`.
  description: "Descubrí películas populares o buscá un título para empezar.",
};

export default async function Home() {
  const user = await getCurrentUser();

  // Se limita a los 5 favoritos más recientes: alcanza para armar
  // recomendaciones variadas sin disparar decenas de llamadas a TMDB
  // en usuarios con muchos favoritos guardados.
  const recentFavorites = user
    ? await prisma.favorite.findMany({
        where: { userId: user.id },
        select: { tmdbId: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      })
    : [];

  const recommendedMovies = user
    ? await getRecommendedMovies(recentFavorites.map((f) => f.tmdbId))
    : [];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          🎬 Buscador de Películas
        </h1>
        <p className="text-muted-foreground">
          Descubrí películas populares, filtrá por género o buscá un título.
        </p>
      </header>

      {/* Sin usuario logueado o sin favoritos guardados, esta sección
          directamente no se renderiza (ni el heading). */}
      {recommendedMovies.length > 0 && (
        <RecommendedSection movies={recommendedMovies} />
      )}

      <div className="flex flex-col gap-6">
        <h2 className="text-xl font-bold text-foreground">Populares</h2>
        <SearchExperience />
      </div>
    </main>
  );
}
