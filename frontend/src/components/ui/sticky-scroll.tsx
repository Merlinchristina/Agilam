"use client";

import { forwardRef } from "react";
import { ReactLenis } from "lenis/react";
import { cn } from "@/lib/utils";

export interface StickyScrollPhoto {
  id?: string;
  src: string;
  alt: string;
  title?: string;
}

export interface StickyScrollProps {
  images?: StickyScrollPhoto[];
  className?: string;
  onSelectPhoto?: (photo: StickyScrollPhoto, index: number) => void;
}

const DEFAULT_PHOTOS: StickyScrollPhoto[] = [
  {
    src: "/uploads/custom/1796486438983-5d014e56d38e-8840.jpg",
    alt: "Student Certificate Distribution Ceremony",
    title: "Student Certificate Distribution Ceremony",
  },
  {
    src: "/uploads/custom/1796394246112-286833a5d057-whatsapp-image-2026-12-04-at-7-14-29-pm.jpg",
    alt: "Thirukkural 1330 Literary Recognition",
    title: "Thirukkural 1330 Literary Recognition",
  },
  {
    src: "/uploads/custom/1796394246188-70bbe64c467b-whatsapp-image-2026-12-04-at-7-14-46-pm.jpg",
    alt: "Annual Trophy & Award Felicitation",
    title: "Annual Trophy & Award Felicitation",
  },
  {
    src: "/uploads/custom/1796394246257-1160c321bf1e-whatsapp-image-2026-12-04-at-7-15-17-pm.jpg",
    alt: "Academy Trophies & Championship Shields",
    title: "Academy Trophies & Championship Shields",
  },
  {
    src: "/uploads/custom/1796394246327-a412b95adf6c-whatsapp-image-2026-12-04-at-7-15-36-pm.jpg",
    alt: "School Thirukkural Competition Winners",
    title: "School Thirukkural Competition Winners",
  },
  {
    src: "/uploads/custom/1796394246391-87a53d86c8a4-whatsapp-image-2026-12-04-at-7-15-58-pm.jpg",
    alt: "Girls Yoga & Outreach Camp",
    title: "Girls Yoga & Outreach Camp",
  },
  {
    src: "/uploads/custom/1796394246454-c22f25a6d83d-whatsapp-image-2026-12-04-at-7-16-18-pm.jpg",
    alt: "Thirukkural Study Batch with Mentor",
    title: "Thirukkural Study Batch with Mentor",
  },
  {
    src: "/uploads/custom/1796394246516-3ca64eaad77d-whatsapp-image-2026-12-04-at-7-16-35-pm.jpg",
    alt: "Thirukkural Meritorious Student Awards",
    title: "Thirukkural Meritorious Student Awards",
  },
  {
    src: "/uploads/custom/1796394246586-ce703682353d-whatsapp-image-2026-12-04-at-7-16-49-pm.jpg",
    alt: "Silambam & Martial Arts Team — Perambalur",
    title: "Silambam & Martial Arts Team — Perambalur",
  },
  {
    src: "/uploads/custom/1796394246656-c86b8f153094-whatsapp-image-2026-12-04-at-7-17-06-pm.jpg",
    alt: "Silambam Junior Squad at Perambalur Meet",
    title: "Silambam Junior Squad at Perambalur Meet",
  },
  {
    src: "/uploads/custom/1796394246728-60d1c8b5f980-whatsapp-image-2026-12-04-at-7-17-41-pm.jpg",
    alt: "Founder with Thirukkural Student Batch",
    title: "Founder with Thirukkural Student Batch",
  },
  {
    src: "/uploads/custom/1796394173752-8b33053242f7-whatsapp-image-2026-12-04-at-2-49-45-pm.jpg",
    alt: "Childrens Holiday Yoga & Activity Camp",
    title: "Childrens Holiday Yoga & Activity Camp",
  },
  {
    src: "/uploads/custom/1796393411642-c7a82fbb8873-9269.jpg",
    alt: "Western Keyboard Music Training Batch",
    title: "Western Keyboard Music Training Batch",
  },
];

function StickyPhotoFigure({
  photo,
  index,
  className,
  onSelectPhoto,
}: {
  photo: StickyScrollPhoto;
  index: number;
  className: string;
  onSelectPhoto?: (photo: StickyScrollPhoto, index: number) => void;
}) {
  return (
    <figure
      className={cn(
        "group relative w-full overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-sm",
        onSelectPhoto && "cursor-pointer",
        className,
      )}
      onClick={() => onSelectPhoto?.(photo, index)}
    >
      <img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
      {photo.title && (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#04391F]/80 via-[#04391F]/35 to-transparent px-4 pb-3 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="block truncate text-sm font-medium text-[#FFF8E5]">
            {photo.title}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Three-column CSS sticky photo showcase powered by Lenis smooth scrolling:
 * two flanking scrollable columns glide past a pinned three-frame centre rail.
 */
export const Component = forwardRef<HTMLDivElement, StickyScrollProps>(
  ({ images, className, onSelectPhoto }, ref) => {
    const source = images && images.length > 0 ? images : DEFAULT_PHOTOS;
    // Populate 5 left + 3 center sticky + 5 right (13 tiles) cleanly
    const filled = Array.from({ length: 13 }, (_, idx) => ({
      ...source[idx % source.length],
      _idx: idx,
    }));

    const leftCol = filled.slice(0, 5);
    const centerCol = filled.slice(5, 8);
    const rightCol = filled.slice(8, 13);

    return (
      <ReactLenis root options={{ smoothWheel: true, syncTouch: false }}>
        <div ref={ref} className={cn("w-full bg-[#FFF8E5]", className)}>
          {/* Desktop 12-column sticky choreography */}
          <div className="hidden grid-cols-12 gap-3 lg:grid">
            <div className="col-span-4 grid gap-3">
              {leftCol.map((photo) => (
                <StickyPhotoFigure
                  key={`left-${photo._idx}-${photo.src}`}
                  photo={photo}
                  index={photo._idx % source.length}
                  className="h-80 xl:h-96"
                  onSelectPhoto={onSelectPhoto}
                />
              ))}
            </div>

            <div className="sticky top-4 col-span-4 grid h-[calc(100vh-2rem)] w-full grid-rows-3 gap-3">
              {centerCol.map((photo) => (
                <StickyPhotoFigure
                  key={`center-${photo._idx}-${photo.src}`}
                  photo={photo}
                  index={photo._idx % source.length}
                  className="h-full"
                  onSelectPhoto={onSelectPhoto}
                />
              ))}
            </div>

            <div className="col-span-4 grid gap-3">
              {rightCol.map((photo) => (
                <StickyPhotoFigure
                  key={`right-${photo._idx}-${photo.src}`}
                  photo={photo}
                  index={photo._idx % source.length}
                  className="h-80 xl:h-96"
                  onSelectPhoto={onSelectPhoto}
                />
              ))}
            </div>
          </div>

          {/* Responsive mobile / tablet grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:hidden">
            {filled.slice(0, Math.min(9, source.length)).map((photo) => (
              <StickyPhotoFigure
                key={`mobile-${photo._idx}-${photo.src}`}
                photo={photo}
                index={photo._idx % source.length}
                className="aspect-[4/3]"
                onSelectPhoto={onSelectPhoto}
              />
            ))}
          </div>
        </div>
      </ReactLenis>
    );
  },
);

Component.displayName = "StickyScrollGallery";

export { Component as StickyScrollGallery };
export default Component;
