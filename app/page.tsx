import type { Metadata } from "next";
import SearchExperience from "@/components/SearchExperience";

export const metadata: Metadata = {
  // Sin "title" acá: la home usa el `default` que ya define el layout
  // raíz, para no duplicarlo con el `template`.
  description: "Buscá películas y mirá sinopsis, duración y géneros al instante.",
};

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          🎬 Buscador de Películas
        </h1>
        <p className="text-muted-foreground">
          Encontrá tu próxima película: escribí un título para empezar.
        </p>
      </header>

      <SearchExperience />
    </main>
  );
}
