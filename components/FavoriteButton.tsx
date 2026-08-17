"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Movie } from "@/lib/tmdb";
import { addFavorite, removeFavorite } from "@/app/actions/favorites";
import { useFavorites } from "@/components/FavoritesProvider";

export default function FavoriteButton({
  movie,
  className = "",
}: {
  movie: Movie;
  className?: string;
}) {
  const { isLoggedIn, favoriteIds, setFavorite } = useFavorites();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isFavorite = favoriteIds.has(movie.id);

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    // MovieCard pone este botón encima de un <Link>: frenamos la
    // navegación y la propagación del click para que tocar el corazón
    // no te mande a la página de detalle.
    event.preventDefault();
    event.stopPropagation();

    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    const nextIsFavorite = !isFavorite;
    // Actualización optimista: cambiamos el corazón ya, antes de que
    // vuelva la Server Action, para que se sienta instantáneo.
    setFavorite(movie.id, nextIsFavorite);

    startTransition(async () => {
      try {
        if (nextIsFavorite) {
          await addFavorite({
            tmdbId: movie.id,
            title: movie.title,
            posterPath: movie.poster_path,
            releaseDate: movie.release_date || null,
            voteAverage: movie.vote_average ?? null,
          });
        } else {
          await removeFavorite(movie.id);
        }
      } catch (error) {
        // Si la Server Action falla, revertimos el estado optimista.
        console.error("No se pudo actualizar el favorito:", error);
        setFavorite(movie.id, isFavorite);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
      title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-black/70 backdrop-blur-sm transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-70 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px]"
        fill={isFavorite ? "#ef4444" : "none"}
        stroke={isFavorite ? "#ef4444" : "#ffffff"}
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21s-6.716-4.35-9.428-8.243C.665 9.983 1.42 6.5 4.34 5.077 6.79 3.883 9.51 4.86 12 7.5c2.49-2.64 5.21-3.617 7.66-2.423 2.92 1.423 3.675 4.906 1.768 7.68C18.716 16.65 12 21 12 21z"
        />
      </svg>
    </button>
  );
}
