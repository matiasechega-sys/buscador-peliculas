"use client";

import { useEffect, useState } from "react";

// Recibe el key de YouTube ya resuelto por el servidor (app/movie/[id]/page.tsx
// llamó a getMovieTrailer ahí): este componente nunca le pide nada a
// TMDB, solo muestra/oculta el modal con el embed.
export default function TrailerButton({
  trailerKey,
}: {
  trailerKey: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);

  // Cerrar con Esc, además del click en el backdrop o en el botón "×".
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Sin tráiler disponible en TMDB: no mostramos el botón (mismo
  // criterio que el resto de la página con datos opcionales, ej. el
  // badge de rating).
  if (!trailerKey) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:bg-accent-hover"
      >
        ▶ Ver tráiler
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl"
            // Frenamos la propagación para que clickear el video no
            // cierre el modal (solo el backdrop o el botón "×" deben).
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar tráiler"
              className="absolute -top-10 right-0 rounded-full p-1 text-2xl text-white/80 hover:text-white"
            >
              ×
            </button>

            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                title="Tráiler"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
