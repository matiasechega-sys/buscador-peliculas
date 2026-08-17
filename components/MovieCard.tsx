import Image from "next/image";
import Link from "next/link";
// "import type" le dice a TypeScript (y a Next.js) que esto es solo un
// tipo: se borra por completo al compilar, no queda ningún rastro en
// el bundle del navegador.
import type { Movie } from "@/lib/tmdb";
import { getPosterUrl } from "@/lib/tmdb-image";
import FavoriteButton from "@/components/FavoriteButton";

export default function MovieCard({ movie }: { movie: Movie }) {
  const posterUrl = getPosterUrl(movie.poster_path, "w300");
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;

  return (
    // Antes esta tarjeta entera era un único <Link>. El botón de
    // favorito no puede ir anidado dentro de un <a> (HTML inválido, y
    // el click del corazón dispararía también la navegación), así que
    // el contenedor pasa a ser un <div> y el <Link> cubre solo la
    // imagen y el texto; el botón queda como hermano, posicionado
    // encima con `absolute`.
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-accent hover:shadow-lg hover:shadow-accent/10">
      <Link href={`/movie/${movie.id}`} className="flex flex-1 flex-col">
        {/* aspect-[2/3] mantiene la proporción clásica de un póster de
            cine, así todas las tarjetas quedan alineadas en la grilla
            aunque las imágenes originales tengan tamaños distintos. */}
        <div className="relative aspect-[2/3] w-full bg-black/5">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={`Póster de ${movie.title}`}
              fill
              sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
              Sin imagen disponible
            </div>
          )}

          {rating && (
            <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              ★ {rating}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="line-clamp-2 text-sm font-semibold text-foreground">
            {movie.title}
          </h3>
          <p className="text-xs text-muted-foreground">{year}</p>
        </div>
      </Link>

      <FavoriteButton movie={movie} className="absolute left-2 top-2" />
    </div>
  );
}
