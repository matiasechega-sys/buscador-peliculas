import { NextRequest, NextResponse } from "next/server";
import { searchMovies } from "@/lib/tmdb";

// GET /api/search?q=batman
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  // Si no mandaron texto, respondemos con una lista vacía en vez de
  // pegarle a TMDB (que además rechaza queries vacías con un error).
  if (!query) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchMovies(query);
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Error en /api/search:", error);
    return NextResponse.json(
      { error: "No se pudo completar la búsqueda. Intentá de nuevo." },
      { status: 502 } // 502: falló el servicio externo (TMDB), no nuestro server
    );
  }
}
