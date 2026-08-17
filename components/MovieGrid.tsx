import type { Movie } from "@/lib/tmdb";
import MovieCardGrid from "./MovieCardGrid";

export type SearchStatus = "loading" | "error" | "success";

interface MovieGridProps {
  status: SearchStatus;
  movies: Movie[];
  errorMessage: string | null;
  // Mensaje para cuando status === "success" pero no hay resultados.
  // Lo arma quien use este componente (SearchExperience), porque el
  // texto cambia según si estás buscando texto o explorando con
  // filtros de género/año.
  emptyMessage: string;
}

export default function MovieGrid({
  status,
  movies,
  errorMessage,
  emptyMessage,
}: MovieGridProps) {
  if (status === "loading") {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {/* 10 skeletons: una cantidad fija que llena la grilla sin
            depender de datos que todavía no llegaron. */}
        {Array.from({ length: 10 }).map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <EmptyState
        message={errorMessage ?? "Ocurrió un error inesperado."}
        isError
      />
    );
  }

  // status === "success" pero sin resultados.
  if (movies.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return <MovieCardGrid movies={movies} />;
}

function EmptyState({
  message,
  isError = false,
}: {
  message: string;
  isError?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-16 text-center">
      <p
        className={
          isError
            ? "text-sm font-medium text-red-500"
            : "text-sm text-muted-foreground"
        }
      >
        {message}
      </p>
    </div>
  );
}

function MovieCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="aspect-[2/3] w-full animate-pulse bg-black/10 dark:bg-white/10" />
      <div className="flex flex-col gap-2 p-3">
        <div className="h-3.5 w-4/5 animate-pulse rounded bg-black/10 dark:bg-white/10" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-black/10 dark:bg-white/10" />
      </div>
    </div>
  );
}
