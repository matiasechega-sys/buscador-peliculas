import Link from "next/link";

export default function MovieNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-3 px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">
        Película no encontrada
      </h1>
      <p className="text-sm text-muted-foreground">
        No pudimos encontrar la película que buscás.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover"
      >
        Volver a la búsqueda
      </Link>
    </main>
  );
}
