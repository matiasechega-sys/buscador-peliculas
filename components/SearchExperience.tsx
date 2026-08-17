"use client";

import { useEffect, useState } from "react";
import type { Movie, Genre, SortOption } from "@/lib/tmdb";
import MovieGrid, { type SearchStatus } from "@/components/MovieGrid";
import FilterBar from "@/components/FilterBar";

const DEBOUNCE_MS = 400;

export default function SearchExperience() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<SearchStatus>("loading");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filtros de exploración (género/orden/año): solo aplican cuando no
  // hay texto en el buscador, TMDB no soporta combinarlos con
  // /search/movie.
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("popularity");
  const [year, setYear] = useState("");

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;

  // Géneros para la barra de filtros: se cargan una sola vez al montar.
  useEffect(() => {
    fetch("/api/genres")
      .then((res) => res.json())
      .then((data: { genres: Genre[] }) => setGenres(data.genres ?? []))
      .catch((error) =>
        console.error("No se pudieron cargar los géneros:", error)
      );
  }, []);

  useEffect(() => {
    const url = isSearching
      ? `/api/search?q=${encodeURIComponent(trimmedQuery)}`
      : `/api/movies?${buildDiscoverParams({ selectedGenre, sortBy, year })}`;

    // Mostramos el loading ya, no recién cuando termine el debounce:
    // así el usuario ve feedback inmediato de que algo va a pasar.
    // Lo hacemos dentro de un setTimeout(0) — sin demora perceptible
    // para quien usa la app — porque React (vía el linter de
    // react-hooks) no permite un setState síncrono suelto en el
    // cuerpo del efecto: solo dentro de un callback, típicamente el
    // de una operación async como esta.
    const loadingTimeoutId = setTimeout(() => setStatus("loading"), 0);

    const controller = new AbortController();

    // El buscador de texto lleva debounce (el usuario está tipeando,
    // no queremos pegarle a la API en cada tecla); los filtros de
    // exploración son clicks discretos, se piden apenas cambian.
    const timeoutId = setTimeout(
      async () => {
        try {
          const res = await fetch(url, { signal: controller.signal });

          if (!res.ok) {
            throw new Error(isSearching ? "La búsqueda falló" : "La carga falló");
          }

          const data: { results: Movie[] } = await res.json();
          setMovies(data.results);
          setStatus("success");
        } catch (error) {
          // Si el fetch se abortó porque el usuario siguió escribiendo
          // o cambió un filtro, no es un error real: ignoramos esta
          // respuesta.
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
          setErrorMessage(
            isSearching
              ? "No se pudo completar la búsqueda. Revisá tu conexión e intentá de nuevo."
              : "No se pudieron cargar las películas. Revisá tu conexión e intentá de nuevo."
          );
          setStatus("error");
        }
      },
      isSearching ? DEBOUNCE_MS : 0
    );

    // React ejecuta esta función de limpieza antes de la próxima vez
    // que corra el efecto (nueva tecla, nuevo filtro) y al desmontar
    // el componente. Cancela el timer y la request en curso.
    return () => {
      clearTimeout(loadingTimeoutId);
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [trimmedQuery, isSearching, selectedGenre, sortBy, year]);

  const emptyMessage = isSearching
    ? `No se encontraron películas para "${trimmedQuery}".`
    : "No se encontraron películas con estos filtros.";

  return (
    <div className="flex flex-col gap-6">
      <SearchBar value={query} onChange={setQuery} />

      {/* Los filtros no aplican durante una búsqueda de texto (TMDB no
          lo soporta): los ocultamos en vez de mostrarlos deshabilitados,
          para no confundir con controles que no hacen nada. Se
          restauran, con lo que el usuario ya tenía elegido, apenas
          borra el texto. */}
      {!isSearching && (
        <FilterBar
          genres={genres}
          selectedGenre={selectedGenre}
          onSelectGenre={setSelectedGenre}
          sortBy={sortBy}
          onSortChange={setSortBy}
          year={year}
          onYearChange={setYear}
        />
      )}

      <MovieGrid
        status={status}
        movies={movies}
        errorMessage={errorMessage}
        emptyMessage={emptyMessage}
      />
    </div>
  );
}

function buildDiscoverParams({
  selectedGenre,
  sortBy,
  year,
}: {
  selectedGenre: number | null;
  sortBy: SortOption;
  year: string;
}): string {
  const params = new URLSearchParams({ sort: sortBy });
  if (selectedGenre !== null) {
    params.set("genre", String(selectedGenre));
  }
  if (year) {
    params.set("year", year);
  }
  return params.toString();
}

function SearchBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
        />
      </svg>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar películas..."
        autoFocus
        className="w-full rounded-xl border border-border bg-card py-3.5 pl-12 pr-11 text-base text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Limpiar búsqueda"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
        >
          ×
        </button>
      )}
    </div>
  );
}
