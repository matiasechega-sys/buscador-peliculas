import Image from "next/image";
import type { CastMember } from "@/lib/tmdb";
import { getProfileUrl } from "@/lib/tmdb-image";

// Server Component sin interactividad: la ficha de película ya
// resolvió el reparto en el servidor (getMovieCredits).
export default function CastList({ cast }: { cast: CastMember[] }) {
  if (cast.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-foreground">Reparto</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {cast.map((member) => (
          <CastCard key={member.id} member={member} />
        ))}
      </div>
    </div>
  );
}

function CastCard({ member }: { member: CastMember }) {
  const photoUrl = getProfileUrl(member.profile_path, "w185");
  const initials = getInitials(member.name);

  return (
    <div className="flex w-20 shrink-0 flex-col items-center gap-2 text-center">
      <div className="relative h-20 w-20 overflow-hidden rounded-full border border-border bg-card">
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={member.name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-accent/10 text-sm font-semibold text-accent">
            {initials}
          </div>
        )}
      </div>
      <div>
        <p className="line-clamp-2 text-xs font-medium text-foreground">
          {member.name}
        </p>
        <p className="line-clamp-2 text-xs text-muted-foreground">
          {member.character}
        </p>
      </div>
    </div>
  );
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
