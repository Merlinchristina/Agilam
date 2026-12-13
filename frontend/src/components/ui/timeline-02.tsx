import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface TimelineItem {
  year: string;
  title: string;
  description: string;
  image: string;
  link?: string;
  linkLabel?: string;
  badge?: string;
}

interface TimelineProps {
  items?: TimelineItem[];
  className?: string;
  /** Automatically advance to the next milestone after this interval (ms). */
  autoPlayMs?: number;
}

const defaultItems: TimelineItem[] = [
  {
    year: '2020',
    title: 'Award for Multidisciplinary Expertise',
    description:
      'Award for Multidisciplinary Expertise from Anantha Kalpha Organisation, Coimbatore.',
    image: '/uploads/custom/1796486438983-5d014e56d38e-8840.jpg',
    badge: 'Award · Coimbatore',
    link: '/achievements',
  },
  {
    year: '2021',
    title: 'Yogachariya Title Award',
    description:
      'Yogachariya title award from Tamil Nadu Yogasana Association.',
    image: '/uploads/custom/1796394246112-286833a5d057-whatsapp-image-2026-12-04-at-7-14-29-pm.jpg',
    badge: 'Title · Tamil Nadu',
    link: '/achievements',
  },
  {
    year: '2022',
    title: 'All India Book of Records — Moon Salutations',
    description:
      'All India Book of Records recognition for team participation in the most Moon Salutations in one hour without a break.',
    image: '/uploads/custom/1796394246188-70bbe64c467b-whatsapp-image-2026-12-04-at-7-14-46-pm.jpg',
    badge: 'Record Recognition',
    link: '/achievements',
  },
  {
    year: '2023',
    title: 'Nova World Book of Records — 108 & 216 Sun Salutations',
    description:
      'Nova World Book of Records recognition for 108 Sun Salutations virtually and a team performance of 216 Sun Salutations virtually.',
    image: '/uploads/custom/1796394246257-1160c321bf1e-whatsapp-image-2026-12-04-at-7-15-17-pm.jpg',
    badge: 'Record Recognition',
    link: '/achievements',
  },
  {
    year: '2024',
    title: '5th Tamil Nadu Sports Yogasana Championship — Second Place',
    description:
      'Second place in the 5th Tamil Nadu Sports Yogasana Championship, Trichy.',
    image: '/uploads/custom/1796394246327-a412b95adf6c-whatsapp-image-2026-12-04-at-7-15-36-pm.jpg',
    badge: 'Championship · Trichy',
    link: '/achievements',
  },
  {
    year: '2025',
    title: 'Yoga Grand Master Award',
    description:
      'Yoga Grand Master Award from Tamil Nadu Sports Yoga Foundation, Karur.',
    image: '/uploads/custom/1796394246391-87a53d86c8a4-whatsapp-image-2026-12-04-at-7-15-58-pm.jpg',
    badge: 'Award · Karur',
    link: '/achievements',
  },
  {
    year: '2026',
    title: 'Lifetime Achievement Award',
    description:
      'Lifetime Achievement Award from Tamil Nadu Yoga Masters Association and Kalaikovil Yogalaya, Trichy.',
    image: '/uploads/custom/1796394246454-c22f25a6d83d-whatsapp-image-2026-12-04-at-7-16-18-pm.jpg',
    badge: 'Lifetime Honour · Trichy',
    link: '/achievements',
  },
];

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export const Timeline = ({ items = defaultItems, className, autoPlayMs = 0 }: TimelineProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualResetKey, setManualResetKey] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const activeItem = items[safeIndex] || defaultItems[0];
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!autoPlayMs || autoPlayMs <= 0 || items.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlayMs, items.length, manualResetKey]);

  // Preload all milestone images for instant, seamless crossfading
  useEffect(() => {
    items.forEach((item) => {
      if (!item.image) return;
      const img = new Image();
      img.src = item.image;
    });
  }, [items]);

  useEffect(() => {
    const activeRef = buttonRefs.current[safeIndex];
    const container = listRef.current;
    if (activeRef && container) {
      const containerRect = container.getBoundingClientRect();
      const btnRect = activeRef.getBoundingClientRect();
      if (window.innerWidth >= 1024) {
        const targetTop =
          container.scrollTop +
          (btnRect.top - containerRect.top) -
          container.clientHeight / 2 +
          btnRect.height / 2;
        container.scrollTo({ top: targetTop, behavior: 'smooth' });
      } else {
        const targetLeft =
          container.scrollLeft +
          (btnRect.left - containerRect.left) -
          container.clientWidth / 2 +
          btnRect.width / 2;
        container.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    }
  }, [safeIndex]);

  if (!activeItem) return null;

  return (
    <div className={cn('w-full', className)}>
      <div className="grid grid-cols-12 items-center gap-6 lg:gap-8">
        {/* Year Selector Rail */}
        <div className="relative col-span-12 flex w-full shrink-0 flex-col items-center lg:col-span-2 lg:w-auto">
          <div
            ref={listRef}
            className="flex w-full snap-x flex-row gap-4 overflow-auto px-6 py-2 [scrollbar-width:none] [-ms-overflow-style:none] md:snap-y lg:h-[28rem] lg:flex-col lg:px-0 lg:py-36 [&::-webkit-scrollbar]:hidden"
            style={{ scrollBehavior: 'smooth' }}
          >
            {items.map((item, index) => (
              <Button
                variant={safeIndex === index ? 'default' : 'outline'}
                key={`${item.year}-${index}`}
                ref={(el) => {
                  buttonRefs.current[index] = el;
                }}
                onClick={() => {
                  setActiveIndex(index);
                  setManualResetKey((k) => k + 1);
                }}
                className={cn(
                  'shrink-0 snap-center rounded-full px-6 py-3 shadow-sm transition-all duration-300',
                  safeIndex === index
                    ? 'scale-105 bg-[#00843D] text-[#FFFFFF] shadow-md'
                    : 'bg-[#FFF8E5] text-[#075B32] hover:bg-[#FFD34E]/60',
                )}
              >
                <span className="text-base font-semibold tracking-tight">
                  {item.year}
                </span>
              </Button>
            ))}
          </div>

          {/* Gradient Overlays */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-28 bg-gradient-to-b from-[#FFFFFF] to-transparent lg:block" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-28 bg-gradient-to-t from-[#FFFFFF] to-transparent lg:block" />
        </div>

        {/* Content & Large Smooth-Crossfading Image */}
        <div className="col-span-12 grid w-full grid-cols-1 items-center gap-8 lg:col-span-10 lg:grid-cols-12 lg:gap-12">
          {/* Text Column */}
          <div className="overflow-hidden lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`text-${activeItem.year}-${safeIndex}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: SMOOTH_EASE }}
                className="flex flex-col items-start gap-3.5"
              >
                {activeItem.badge && (
                  <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#00843D] sm:text-base">
                    {activeItem.badge}
                  </span>
                )}
                <h2 className="font-serif-display text-6xl font-semibold tracking-tight text-[#075B32] md:text-7xl lg:text-8xl">
                  {activeItem.year}
                </h2>
                <h3 className="font-serif-display text-2xl font-semibold leading-tight text-[#075B32] sm:text-3xl lg:text-4xl">
                  {activeItem.title}
                </h3>
                <p className="text-base leading-relaxed text-[#1E3A2A]/90 sm:text-lg">
                  {activeItem.description}
                </p>

                {activeItem.link && (
                  <div className="pt-2">
                    {activeItem.link.startsWith('/') ? (
                      <Link
                        to={activeItem.link}
                        className="group inline-flex items-center gap-2 text-base font-semibold text-[#075B32] transition-colors hover:text-[#00843D]"
                      >
                        <span>{activeItem.linkLabel || 'Explore Full Achievements'}</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-45" />
                      </Link>
                    ) : (
                      <a
                        href={activeItem.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 text-base font-semibold text-[#075B32] transition-colors hover:text-[#00843D]"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-45" />
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Large Image Stage with Simultaneous Crossfade */}
          <div className="w-full lg:col-span-7">
            <div className="relative aspect-[4/3] min-h-[280px] w-full overflow-hidden rounded-3xl bg-[#FFF8E5] shadow-lg sm:min-h-[380px] lg:aspect-[16/11] lg:min-h-[460px]">
              <AnimatePresence initial={false}>
                <motion.img
                  key={`img-${activeItem.image}-${safeIndex}`}
                  src={activeItem.image}
                  alt={activeItem.title}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
