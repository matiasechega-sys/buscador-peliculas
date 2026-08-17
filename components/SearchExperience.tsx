"use client";

import { useEffect, useState } from "react";
import type { Movie } from "@/lib/tmdb";
import MovieGrid, { type SearchStatus } from "@/components/MovieGrid";

const DEBOUNCE_MS = 400;

export default function SearchExperience() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const trimmedQuery = query.trim();

  useEffect(() => {
    // Input vacío: no hay nada que sincronizar con el exterior (no
    // llamamos a la API), así que no seteamos estado acá — el estado
    // "idle" se calcula directo en el render, más abajo.
    if (!trimmedQuery) {
      return;
    }

    // Mostramos el loading ya, no recién cuando termine el debounce:
    // así el usuario ve feedback inmediato de que algo va a pasar.
    // Lo hacemos dentro de un setTimeout(0) — sin demora perceptible
    // para quien usa la app — porque React (vía el linter de
    // react-hooks) no permite un setState síncrono suelto en el
    // cuerpo del efecto: solo dentro de un callback, típicamente el
    // de una operación async como esta.
    const loadingTimeoutId = setTimeout(() => setStatus("loading"), 0);

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          throw new Error("La búsqueda falló");
        }

        const data: { results: Movie[] } = await res.json();
        setMovies(data.results);
        setStatus("success");
      } catch (error) {
        // Si el fetch se abortó porque el usuario siguió escribiendo,
        // no es un error real: simplemente ignoramos esta respuesta.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorMessage(
          "No se pudo completar la búsqueda. Revisá tu conexión e intentá de nuevo."
        );
        setStatus("error");
      }
    }, DEBOUNCE_MS);

    // React ejecuta esta función de limpieza antes de la próxima
    // vez que corra el efecto (o sea, en cada tecla nueva) y al
    // desmontar el componente. Cancela el timer y la request en curso.
    return () => {
      clearTimeout(loadingTimeoutId);
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [trimmedQuery]);

  // Con el input vacío mostramos "idle" y ninguna película, sin
  // importar qué haya quedado guardado en `status`/`movies` de una
  // búsqueda anterior (se recalcula solo, no hace falta "limpiarlo").
  const effectiveStatus: SearchStatus = trimmedQuery ? status : "idle";
  const effectiveMovies = trimmedQuery ? movies : [];

  return (
    <div className="flex flex-col gap-6">
      <SearchBar value={query} onChange={setQuery} />
      <MovieGrid
        status={effectiveStatus}
        movies={effectiveMovies}
        query={trimmedQuery}
        errorMessage={errorMessage}
      />
    </div>
  );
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
