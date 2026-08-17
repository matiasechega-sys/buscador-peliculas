import type { Genre, SortOption } from "@/lib/tmdb";

const SORT_LABELS: Record<SortOption, string> = {
  popularity: "Popularidad",
  top_rated: "Mejor valoradas",
  newest: "Más recientes",
  oldest: "Más antiguas",
};

const CURRENT_YEAR = new Date().getFullYear();
// Del año actual hacia atrás hasta 1950: suficiente rango para no
// pedirle a TMDB una lista de años que en la práctica nadie navega.
const YEARS = Array.from(
  { length: CURRENT_YEAR - 1950 + 1 },
  (_, i) => CURRENT_YEAR - i
);

interface FilterBarProps {
  genres: Genre[];
  selectedGenre: number | null;
  onSelectGenre: (genreId: number | null) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  year: string;
  onYearChange: (year: string) => void;
}

export default function FilterBar({
  genres,
  selectedGenre,
  onSelectGenre,
  sortBy,
  onSortChange,
  year,
  onYearChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 overflow-x-auto pb-1">
        <GenrePill
          label="Todas"
          active={selectedGenre === null}
          onClick={() => onSelectGenre(null)}
        />
        {genres.map((genre) => (
          <GenrePill
            key={genre.id}
            label={genre.name}
            active={selectedGenre === genre.id}
            onClick={() => onSelectGenre(genre.id)}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <FilterSelect
          label="Ordenar por"
          value={sortBy}
          onChange={(value) => onSortChange(value as SortOption)}
        >
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          label="Año"
          value={year}
          onChange={onYearChange}
        >
          <option value="">Todos</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </FilterSelect>
      </div>
    </div>
  );
}

function GenrePill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-sm whitespace-nowrap transition ${
        active
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-card text-muted-foreground hover:border-accent hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-border bg-card px-3 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
      >
        {children}
      </select>
    </label>
  );
}
