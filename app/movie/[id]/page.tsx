import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMovieDetails, getMovieTrailer, getMovieCredits } from "@/lib/tmdb";
import { getPosterUrl } from "@/lib/tmdb-image";
import FavoriteButton from "@/components/FavoriteButton";
import TrailerButton from "@/components/TrailerButton";
import CastList from "@/components/CastList";

// generateMetadata corre en el servidor y puede usar los mismos datos
// que la página: así la pestaña del navegador y las previews de
// redes sociales muestran el título real de la película en vez de
// un genérico "Buscador de Películas".
export async function generateMetadata({
  params,
}: PageProps<"/movie/[id]">): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovieDetails(id);

  if (!movie) {
    return { title: "Película no encontrada" };
  }

  return {
    title: movie.title,
    description: movie.overview || undefined,
  };
}

export default async function MovieDetailPage({
  params,
}: PageProps<"/movie/[id]">) {
  const { id } = await params;
  const movie = await getMovieDetails(id);

  // Si TMDB respondió 404 (id inexistente), renderizamos el
  // not-found.tsx de esta misma carpeta en vez de romper la página.
  // Chequeamos esto antes de pedir tráiler/reparto: si el id no
  // existe, esos otros endpoints de TMDB también fallarían.
  if (!movie) {
    notFound();
  }

  const [trailer, credits] = await Promise.all([
    getMovieTrailer(id),
    getMovieCredits(id),
  ]);

  const posterUrl = getPosterUrl(movie.poster_path, "w500");
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;
  const runtime = formatRuntime(movie.runtime);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="w-fit text-sm text-muted-foreground hover:text-accent"
      >
        ← Volver a la búsqueda
      </Link>

      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="relative aspect-[2/3] w-full max-w-[260px] shrink-0 overflow-hidden rounded-xl border border-border bg-card">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={`Póster de ${movie.title}`}
              fill
              sizes="260px"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
              Sin imagen disponible
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                {movie.title}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {year} {runtime && `· ${runtime}`}
              </p>
            </div>
            <FavoriteButton movie={movie} className="shrink-0" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {rating && (
              <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">
                ★ {rating}
              </span>
            )}
            {movie.genres.map((genre) => (
              <span
                key={genre.id}
                className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground"
              >
                {genre.name}
              </span>
            ))}
          </div>

          {credits.director && (
            <p className="text-sm text-muted-foreground">
              Dirigida por{" "}
              <span className="text-foreground">{credits.director}</span>
            </p>
          )}

          <TrailerButton trailerKey={trailer?.key ?? null} />

          <div>
            <h2 className="mb-1 text-sm font-semibold text-foreground">
              Sinopsis
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {movie.overview || "No hay sinopsis disponible para esta película."}
            </p>
          </div>
        </div>
      </div>

      <CastList cast={credits.cast} />
    </main>
  );
}

function formatRuntime(minutes: number | null): string | null {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
}
