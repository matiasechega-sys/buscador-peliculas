import type { Movie } from "@/lib/tmdb";
import MovieCard from "./MovieCard";

// Grilla de MovieCards a secas, sin manejo de status/loading/error: la
// usan MovieGrid (búsqueda/exploración), la página de favoritos y la
// sección de recomendaciones, que ya resuelven sus datos antes de
// llegar acá.
export default function MovieCardGrid({ movies }: { movies: Movie[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
