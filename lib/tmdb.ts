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

interface TMDBSearchResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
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
