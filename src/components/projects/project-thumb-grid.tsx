import Image from "next/image";
import Link from "next/link";

export type ProjectThumb = {
  src: string;
  alt: string;
  position: string;
  href: string;
  title: string;
};

/** Compact covers for the gap beside the montage form. Six photos, so the grid is 3×2 on desktop and 2 columns on a phone. */
export function ProjectThumbGrid({ photos }: { photos: ProjectThumb[] }) {
  if (!photos.length) return null;
  return (
    <ul className="grid h-auto grid-cols-2 gap-2 lg:h-full lg:min-h-[168px] lg:grid-cols-3 lg:grid-rows-2 lg:gap-2.5">
      {photos.map((photo) => (
        <li key={photo.src} className="min-h-0">
          <Link
            href={photo.href}
            className="relative block h-20 overflow-hidden bg-kg-kalk no-underline bevel-8 hover:no-underline sm:h-24 lg:h-full lg:min-h-[72px]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 1024px) 240px, 45vw"
              className="object-cover"
              style={{ objectPosition: photo.position }}
            />
            <span className="sr-only">{photo.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
