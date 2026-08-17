// Este módulo es "solo servidor": únicamente lo importan Route Handlers
// y Server Components. Nunca un archivo con "use client" en la parte de
// arriba, porque si no, Next.js metería este código (y la API key) en el
// bundle que se descarga el navegador.

const TMDB_API_BASE = "https://api.themoviedb.org/3";

// Re-exportamos getPosterUrl acá para que el resto del código de
// servidor lo siga encontrando en "@/lib/tmdb" si lo necesita, aunque
// la implementación real vive en un archivo sin secretos (ver por qué
// en lib/tmdb-image.ts).
export { getPosterUrl } from "./tmdb-image";

// TMDB devuelve el texto en inglés si no le pedís un idioma.
// Como la app es en español, le pedimos siempre es-ES.
const LANGUAGE = "es-ES";

function getApiKey(): string {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    // Falla rápido y con un mensaje claro si alguien se olvidó de
    // configurar el .env, en vez de dejar que TMDB devuelva un 401 críptico.
    throw new Error(
      "Falta la variable de entorno TMDB_API_KEY. Definila en tu archivo .env"
    );
  }
  return apiKey;
}

// --- Tipos ---
// Recortamos la respuesta de TMDB a solo los campos que la app usa.

export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string; // formato "YYYY-MM-DD" (puede venir vacío)
  vote_average: number;
  overview: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieDetails extends Movie {
  runtime: number | null; // minutos
  genres: Genre[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export type SortOption = "popularity" | "top_rated" | "newest" | "oldest";

interface TMDBSearchResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

interface TMDBGenresResponse {
  genres: Genre[];
}

interface TMDBVideo {
  key: string; // id del video en YouTube
  name: string;
  site: string; // "YouTube" | "Vimeo" | ...
  type: string; // "Trailer" | "Teaser" | "Clip" | ...
  official: boolean;
}

interface TMDBVideosResponse {
  results: TMDBVideo[];
}

interface TMDBCreditsResponse {
  cast: CastMember[];
  crew: Array<{ job: string; name: string }>;
}

// --- Llamadas a TMDB ---

/**
 * Busca películas por título. Devuelve un array vacío si no hay
 * resultados (nunca null), para que el componente que lo consume
 * no tenga que chequear dos casos distintos.
 */
export async function searchMovies(query: string): Promise<Movie[]> {
  const url = new URL(`${TMDB_API_BASE}/search/movie`);
  url.searchParams.set("api_key", getApiKey());
  url.searchParams.set("query", query);
  url.searchParams.set("language", LANGUAGE);
  url.searchParams.set("include_adult", "false");

  const res = await fetch(url, {
    // No cacheamos: cada búsqueda es distinta y queremos datos frescos.
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Error al buscar en TMDB (status ${res.status})`);
  }

  const data: TMDBSearchResponse = await res.json();
  return data.results;
}

/**
 * Trae el detalle de una película por id.
 * Devuelve null si TMDB responde 404 (id inexistente), para que la
 * página de detalle pueda mostrar un "no encontrada" en vez de romper.
 */
export async function getMovieDetails(
  id: string | number
): Promise<MovieDetails | null> {
  const url = new URL(`${TMDB_API_BASE}/movie/${id}`);
  url.searchParams.set("api_key", getApiKey());
  url.searchParams.set("language", LANGUAGE);

  const res = await fetch(url, { cache: "no-store" });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error(`Error al obtener la película en TMDB (status ${res.status})`);
  }

  return res.json();
}

/**
 * Lista de géneros de TMDB. Cambia casi nunca, así que la cacheamos
 * (a diferencia de las búsquedas/listados, que piden datos frescos).
 */
export async function getGenres(): Promise<Genre[]> {
  const url = new URL(`${TMDB_API_BASE}/genre/movie/list`);
  url.searchParams.set("api_key", getApiKey());
  url.searchParams.set("language", LANGUAGE);

  const res = await fetch(url, {
    next: { revalidate: 60 * 60 * 24 }, // 24hs
  });

  if (!res.ok) {
    throw new Error(`Error al obtener los géneros de TMDB (status ${res.status})`);
  }

  const data: TMDBGenresResponse = await res.json();
  return data.genres;
}

// Traduce las opciones de orden que expone la UI a los valores que
// espera el parámetro sort_by de /discover/movie.
const SORT_BY_MAP: Record<SortOption, string> = {
  popularity: "popularity.desc",
  top_rated: "vote_average.desc",
  newest: "primary_release_date.desc",
  oldest: "primary_release_date.asc",
};

export interface DiscoverOptions {
  genreId?: number;
  sortBy?: SortOption;
  year?: number;
  page?: number;
}

/**
 * Listado de películas por defecto ("populares", sin parámetros) y con
 * filtros de género/orden/año. Un solo endpoint para ambos casos: sin
 * filtros, sort_by=popularity.desc ya es el equivalente a /movie/popular.
 */
export async function discoverMovies(
  options: DiscoverOptions = {}
): Promise<Movie[]> {
  const { genreId, sortBy = "popularity", year, page = 1 } = options;

  const url = new URL(`${TMDB_API_BASE}/discover/movie`);
  url.searchParams.set("api_key", getApiKey());
  url.searchParams.set("language", LANGUAGE);
  url.searchParams.set("include_adult", "false");
  url.searchParams.set("sort_by", SORT_BY_MAP[sortBy]);
  url.searchParams.set("page", String(page));

  if (genreId) {
    url.searchParams.set("with_genres", String(genreId));
  }
  if (year) {
    url.searchParams.set("primary_release_year", String(year));
  }
  // "Mejor valoradas" sin este piso trae películas con 1-2 votos en 10,
  // no las que la gente realmente considera las mejores.
  if (sortBy === "top_rated") {
    url.searchParams.set("vote_count.gte", "200");
  }

  const res = await fetch(url, { cache: "no-store" });

  if (!res.ok) {
    throw new Error(`Error al listar películas en TMDB (status ${res.status})`);
  }

  const data: TMDBSearchResponse = await res.json();
  return data.results;
}

/**
 * Recomendaciones combinadas a partir de los favoritos del usuario:
 * pide /recommendations de cada favorito, junta y dedupea los
 * resultados, y saca cualquier película que ya sea favorita.
 */
export async function getRecommendedMovies(
  favoriteTmdbIds: number[]
): Promise<Movie[]> {
  if (favoriteTmdbIds.length === 0) {
    return [];
  }

  const favoriteIdSet = new Set(favoriteTmdbIds);

  const settled = await Promise.allSettled(
    favoriteTmdbIds.map(async (id) => {
      const url = new URL(`${TMDB_API_BASE}/movie/${id}/recommendations`);
      url.searchParams.set("api_key", getApiKey());
      url.searchParams.set("language", LANGUAGE);

      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(
          `Error al obtener recomendaciones de TMDB (status ${res.status})`
        );
      }

      const data: TMDBSearchResponse = await res.json();
      return data.results;
    })
  );

  // Cuenta cuántas veces aparece cada película entre las recomendaciones
  // de los distintos favoritos: aparecer más de una vez es una señal de
  // que cruza con más de un gusto del usuario, así que la priorizamos.
  const movieById = new Map<number, Movie>();
  const timesRecommended = new Map<number, number>();

  for (const result of settled) {
    // Si un favorito individual falló en TMDB, seguimos con los demás
    // en vez de tirar abajo toda la sección de recomendaciones.
    if (result.status !== "fulfilled") continue;

    for (const movie of result.value) {
      if (favoriteIdSet.has(movie.id)) continue; // nunca recomendar un favorito ya guardado
      movieById.set(movie.id, movie);
      timesRecommended.set(movie.id, (timesRecommended.get(movie.id) ?? 0) + 1);
    }
  }

  return Array.from(movieById.values())
    .sort((a, b) => {
      const timesDiff = timesRecommended.get(b.id)! - timesRecommended.get(a.id)!;
      if (timesDiff !== 0) return timesDiff;
      return b.vote_average - a.vote_average;
    })
    .slice(0, 12);
}

/**
 * Tráiler oficial de YouTube para el botón "Ver tráiler". TMDB no
 * siempre tiene un video cargado en es-ES, así que si la primera
 * pasada no encuentra nada reintentamos sin idioma (default de TMDB).
 */
export async function getMovieTrailer(
  id: string | number
): Promise<{ key: string; name: string } | null> {
  const videos = await fetchVideos(id, LANGUAGE);
  const trailer = pickTrailer(videos) ?? pickTrailer(await fetchVideos(id));
  return trailer ? { key: trailer.key, name: trailer.name } : null;
}

async function fetchVideos(
  id: string | number,
  language?: string
): Promise<TMDBVideo[]> {
  const url = new URL(`${TMDB_API_BASE}/movie/${id}/videos`);
  url.searchParams.set("api_key", getApiKey());
  if (language) {
    url.searchParams.set("language", language);
  }

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Error al obtener videos de TMDB (status ${res.status})`);
  }

  const data: TMDBVideosResponse = await res.json();
  return data.results;
}

function pickTrailer(videos: TMDBVideo[]): TMDBVideo | null {
  const youtube = videos.filter((v) => v.site === "YouTube");
  return (
    youtube.find((v) => v.type === "Trailer" && v.official) ??
    youtube.find((v) => v.type === "Trailer") ??
    youtube.find((v) => v.type === "Teaser") ??
    null
  );
}

/**
 * Reparto principal y director para la ficha de película.
 */
export async function getMovieCredits(
  id: string | number
): Promise<{ cast: CastMember[]; director: string | null }> {
  const url = new URL(`${TMDB_API_BASE}/movie/${id}/credits`);
  url.searchParams.set("api_key", getApiKey());
  url.searchParams.set("language", LANGUAGE);

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Error al obtener el reparto en TMDB (status ${res.status})`);
  }

  const data: TMDBCreditsResponse = await res.json();

  const directors = data.crew
    .filter((member) => member.job === "Director")
    .map((member) => member.name);

  return {
    cast: data.cast.slice(0, 10),
    director: directors.length > 0 ? directors.join(", ") : null,
  };
}
