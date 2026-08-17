import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import MovieCard from "@/components/MovieCard";
import type { Movie } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "Mis favoritos",
};

export default async function FavoritosPage() {
  const user = await getCurrentUser();
  if (!user) {
    // proxy.ts ya cubre esto de forma optimista, pero la página igual
    // hace su propio chequeo contra la base: es la barrera real.
    redirect("/login?from=/favoritos");
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  // Usamos el snapshot guardado al favoritear (título, poster, año,
  // rating) en vez de volver a pedirle cada película a TMDB.
  const movies: Movie[] = favorites.map((favorite) => ({
    id: favorite.tmdbId,
    title: favorite.title,
    poster_path: favorite.posterPath,
    release_date: favorite.releaseDate ?? "",
    vote_average: favorite.voteAverage ?? 0,
    overview: "",
  }));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Mis favoritos
        </h1>
        <p className="text-muted-foreground">
          {movies.length > 0
            ? `Tenés ${movies.length} película${
                movies.length === 1 ? "" : "s"
              } guardada${movies.length === 1 ? "" : "s"}.`
            : "Todavía no guardaste ninguna película."}
        </p>
      </header>

      {movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">
            Tocá el ♥ en cualquier película para guardarla acá.
          </p>
          <Link
            href="/"
            className="text-sm font-medium text-accent hover:text-accent-hover"
          >
            Buscar películas
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </main>
  );
}
