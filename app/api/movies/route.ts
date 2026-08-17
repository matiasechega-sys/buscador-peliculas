import { NextRequest, NextResponse } from "next/server";
import { discoverMovies, type SortOption } from "@/lib/tmdb";

const VALID_SORT_OPTIONS: SortOption[] = [
  "popularity",
  "top_rated",
  "newest",
  "oldest",
];

function parseSort(value: string | null): SortOption {
  if (value && VALID_SORT_OPTIONS.includes(value as SortOption)) {
    return value as SortOption;
  }
  return "popularity";
}

// GET /api/movies?genre=28&sort=top_rated&year=2020&page=1
// Sin parámetros, es el listado de "populares".
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const genreParam = params.get("genre");
  const yearParam = params.get("year");
  const pageParam = params.get("page");

  try {
    const results = await discoverMovies({
      genreId: genreParam ? Number(genreParam) : undefined,
      sortBy: parseSort(params.get("sort")),
      year: yearParam ? Number(yearParam) : undefined,
      page: pageParam ? Number(pageParam) : undefined,
    });
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Error en /api/movies:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las películas. Intentá de nuevo." },
      { status: 502 } // 502: falló el servicio externo (TMDB), no nuestro server
    );
  }
}
