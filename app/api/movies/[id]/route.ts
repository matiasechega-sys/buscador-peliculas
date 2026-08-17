import { NextRequest, NextResponse } from "next/server";
import { getMovieDetails } from "@/lib/tmdb";

// GET /api/movies/123
// `RouteContext<'/api/movies/[id]'>` es un helper que Next.js genera
// automáticamente (al correr `next dev`/`next build`) a partir de la
// carpeta [id]: nos tipa `ctx.params` sin que tengamos que escribirlo a mano.
export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/movies/[id]">
) {
  const { id } = await ctx.params;

  try {
    const movie = await getMovieDetails(id);

    if (!movie) {
      return NextResponse.json(
        { error: "Película no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(movie);
  } catch (error) {
    console.error("Error en /api/movies/[id]:", error);
    return NextResponse.json(
      { error: "No se pudo obtener la película. Intentá de nuevo." },
      { status: 502 }
    );
  }
}
