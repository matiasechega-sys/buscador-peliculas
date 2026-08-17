"use client";

import { createContext, useCallback, useContext, useState } from "react";

type FavoritesContextValue = {
  isLoggedIn: boolean;
  favoriteIds: Set<number>;
  setFavorite: (tmdbId: number, isFavorite: boolean) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

// Se inicializa desde app/layout.tsx (Server Component) con el set de
// ids de TMDB que el usuario logueado ya tiene en favoritos, resuelto
// en una sola consulta a la base. Así el corazón de cada MovieCard sabe
// su estado inicial sin pedirlo de nuevo, ya sea que la tarjeta venga
// de una búsqueda (client-side fetch) o de la página de detalle
// (Server Component).
export default function FavoritesProvider({
  isLoggedIn,
  initialFavoriteIds,
  children,
}: {
  isLoggedIn: boolean;
  initialFavoriteIds: number[];
  children: React.ReactNode;
}) {
  const [favoriteIds, setFavoriteIds] = useState(
    () => new Set(initialFavoriteIds)
  );

  const setFavorite = useCallback((tmdbId: number, isFavorite: boolean) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (isFavorite) {
        next.add(tmdbId);
      } else {
        next.delete(tmdbId);
      }
      return next;
    });
  }, []);

  return (
    <FavoritesContext.Provider value={{ isLoggedIn, favoriteIds, setFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites debe usarse dentro de <FavoritesProvider>.");
  }
  return context;
}
