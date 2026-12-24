import Image from "next/image";
import type { Profile } from "@/lib/schemas";

export function DirectorCard({ profile }: { profile: Profile }) {
  return (
    <figure className="w-full max-w-sm rounded-xl border bg-card p-7 text-center text-card-foreground">
      {/* An uploaded photo previews from memory in the admin, which next/image cannot optimise. */}
      <Image src={profile.photo} alt={`Portrait of ${profile.name}`} width={176} height={176} unoptimized={profile.photo.startsWith("blob:")} priority className="mx-auto size-40 rounded-full object-cover" />
      <figcaption className="mt-5"><strong className="block font-display text-xl font-bold">{profile.name}</strong><span className="mt-0.5 block font-semibold text-primary">{profile.title}</span><span className="mt-3 block text-muted-foreground">{profile.bio}</span></figcaption>
    </figure>
  );
}
