import { NextResponse } from "next/server";
import { getGenres } from "@/lib/tmdb";

// GET /api/genres
export async function GET() {
  try {
    const genres = await getGenres();
    return NextResponse.json({ genres });
  } catch (error) {
    console.error("Error en /api/genres:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar los géneros. Intentá de nuevo." },
      { status: 502 } // 502: falló el servicio externo (TMDB), no nuestro server
    );
  }
}
