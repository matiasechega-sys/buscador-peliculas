import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { logout } from "@/app/actions/auth";
import FavoritesProvider from "@/components/FavoritesProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // `template` arma el título de las páginas hijas como "X · Buscador
  // de Películas" (lo usamos en app/movie/[id]/page.tsx). `default` es
  // el título para rutas que no definen el suyo propio.
  title: {
    template: "%s · Buscador de Películas",
    default: "Buscador de Películas",
  },
  description: "Buscá películas y mirá sinopsis, duración y géneros al instante.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();

  // Se resuelve una sola vez acá arriba y se pasa como estado inicial
  // a FavoritesProvider, así ninguna MovieCard necesita pedir por su
  // cuenta si la película ya es favorita.
  const initialFavoriteIds = user
    ? (
        await prisma.favorite.findMany({
          where: { userId: user.id },
          select: { tmdbId: true },
        })
      ).map((favorite) => favorite.tmdbId)
    : [];

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <FavoritesProvider
          isLoggedIn={Boolean(user)}
          initialFavoriteIds={initialFavoriteIds}
        >
          <header className="border-b border-border">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
              <Link
                href="/"
                className="text-sm font-semibold text-foreground hover:text-accent"
              >
                🎬 Buscador de Películas
              </Link>

              <div className="flex items-center gap-4 text-sm">
                <Link
                  href="/favoritos"
                  className="text-muted-foreground hover:text-foreground"
                >
                  Mis favoritos
                </Link>

                {user ? (
                  <form action={logout}>
                    <button
                      type="submit"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Cerrar sesión
                    </button>
                  </form>
                ) : (
                  <Link
                    href="/login"
                    className="font-medium text-accent hover:text-accent-hover"
                  >
                    Iniciar sesión
                  </Link>
                )}
              </div>
            </div>
          </header>

          {children}
        </FavoritesProvider>
      </body>
    </html>
  );
}
