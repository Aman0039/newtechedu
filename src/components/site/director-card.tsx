import Image from "next/image";
import type { Profile } from "@/lib/schemas";

/** The director beside a large portrait. It goes by its own width, so the admin preview shows the phone version. */
export function DirectorCard({ profile, headingId }: { profile: Profile; /** Makes the name the heading of a section. */ headingId?: string }) {
  const Name = headingId ? "h2" : "strong";
  // An uploaded photo previews from memory in the admin, which Next.js cannot optimise.
  return (
    <div className="@container">
      <figure className="grid items-center gap-8 @2xl:grid-cols-[17rem_1fr] @2xl:gap-10 @3xl:grid-cols-[minmax(0,24rem)_1fr] @3xl:gap-16 @5xl:gap-24">
        <div className="group w-full max-w-[25rem] rounded-[1.75rem] bg-white p-2.5 shadow-[0_30px_60px_-24px_rgb(28_25_23/0.45)] ring-1 ring-black/5 @2xl:max-w-none">
          <div className="aspect-[4/5] overflow-hidden rounded-[1.2rem] bg-stone-200">
            <Image src={profile.photo} alt={`Portrait of ${profile.name}`} width={832} height={1040} sizes="(min-width: 1024px) 384px, (min-width: 480px) 400px, 90vw" unoptimized={profile.photo.startsWith("blob:")} draggable={false} className="size-full object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-[1.02]" />
          </div>
        </div>
        <figcaption className="min-w-0">
          <Name id={headingId} className="block font-display text-4xl font-bold leading-[1.05] tracking-tight [overflow-wrap:anywhere] @3xl:text-6xl @5xl:text-7xl">{profile.name}</Name>
          <span className="mt-3 block text-xl font-semibold text-primary @3xl:mt-4 @3xl:text-2xl">{profile.title}</span>
          <span className="mt-6 block max-w-2xl text-xl leading-relaxed text-foreground [text-wrap:pretty] @3xl:mt-8 @3xl:text-3xl @3xl:leading-snug">{profile.bio}</span>
        </figcaption>
      </figure>
    </div>
  );
}
