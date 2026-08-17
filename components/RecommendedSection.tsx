import type { Movie } from "@/lib/tmdb";
import MovieCardGrid from "@/components/MovieCardGrid";

// Server Component: recibe las películas ya resueltas por app/page.tsx
// (que a su vez llama a getRecommendedMovies directo desde el
// servidor, sin pasar por ningún Route Handler — no hace falta, nadie
// del lado del cliente pide esto).
export default function RecommendedSection({ movies }: { movies: Movie[] }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold text-foreground">
        Recomendadas para vos
      </h2>
      <MovieCardGrid movies={movies} />
    </section>
  );
}
