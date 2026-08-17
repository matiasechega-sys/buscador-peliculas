// A diferencia de lib/tmdb.ts, este archivo NO tiene secretos ni hace
// fetch: solo arma URLs de imágenes con texto. Por eso es seguro
// importarlo tanto desde Server Components como desde Client Components
// (ej: components/MovieCard.tsx).

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

/**
 * Arma la URL completa de un póster a partir del poster_path que
 * devuelve TMDB (ej: "/abc123.jpg"). Si la película no tiene póster,
 * devuelve null para que el componente muestre un placeholder.
 *
 * Tamaños válidos de TMDB: w200, w300, w500, w780, original.
 */
export function getPosterUrl(
  posterPath: string | null,
  size: "w200" | "w300" | "w500" | "w780" = "w500"
): string | null {
  if (!posterPath) return null;
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`;
}

/**
 * Igual que getPosterUrl pero para fotos de actores (reparto). TMDB
 * expone otro set de tamaños válidos para "profile" que para "poster".
 */
export function getProfileUrl(
  profilePath: string | null,
  size: "w45" | "w185" | "h632" | "original" = "w185"
): string | null {
  if (!profilePath) return null;
  return `${TMDB_IMAGE_BASE}/${size}${profilePath}`;
}
