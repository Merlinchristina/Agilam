import {
  type CSSProperties,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

function useGSAP(
  callback: () => void | (() => void),
  options?: {
    dependencies?: unknown[];
    scope?: { current: Element | null } | Element | null;
  },
) {
  const deps = options?.dependencies ?? [];
  const scope = options?.scope;
  const ctxRef = useRef<gsap.Context | null>(null);
  const cleanupRef = useRef<(() => void) | undefined>(undefined);

  useLayoutEffect(() => {
    const el =
      scope && typeof scope === 'object' && 'current' in scope
        ? scope.current
        : (scope as Element | null);
    ctxRef.current = gsap.context(() => {}, el ?? undefined);
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = undefined;
      ctxRef.current?.revert();
      ctxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (!ctxRef.current) return;
    cleanupRef.current?.();
    const ret = ctxRef.current.add(callback);
    cleanupRef.current = typeof ret === 'function' ? ret : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

const monthOrder = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
} as const;

type Month = keyof typeof monthOrder;

export type TimelineJourneyItem = {
  id: string;
  year: string;
  month?: Month;
  badge?: string;
  content: string;
};

type SplitTextInstance = InstanceType<typeof SplitText>;

export type TimelineProps = {
  title?: string;
  periodLabel?: string;
  textColor?: string;
  mutedTextColor?: string;
  activeColor?: string;
  backgroundColor?: string;
  imageUrl?: string;
  imageAlt?: string;
  topItems?: TimelineJourneyItem[];
  bottomItems?: TimelineJourneyItem[];
  ctaLabel?: string;
  ctaHref?: string;
  /** Reveal animation duration, in seconds. */
  duration?: number;
  /** Fallback reveal duration when `duration` is omitted, in seconds. */
  scrollDuration?: number;
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQueryList.addEventListener('change', callback);
  return () => mediaQueryList.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches ?? false;
}

function getServerReducedMotionSnapshot() {
  return false;
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot,
  );
}

const defaultTopJourneyData: TimelineJourneyItem[] = [
  {
    id: '2020-expertise',
    year: '2020',
    badge: 'Coimbatore',
    content: 'Award for Multidisciplinary Expertise — Anantha Kalpha Organisation',
  },
  {
    id: '2021-yogachariya',
    year: '2021',
    badge: 'Tamil Nadu',
    content: 'Yogachariya Title Award — Tamil Nadu Yogasana Association',
  },
  {
    id: '2023-nova',
    year: '2023',
    badge: 'World Record',
    content: 'Nova World Book of Records — 108 & 216 Sun Salutations',
  },
  {
    id: '2026-lifetime',
    year: '2026',
    badge: 'Trichy',
    content: 'Lifetime Achievement Award — TN Yoga Masters Association',
  },
];

const defaultBottomJourneyData: TimelineJourneyItem[] = [
  {
    id: '2022-moon',
    year: '2022',
    badge: 'India',
    content: 'All India Book of Records — Moon Salutations',
  },
  {
    id: '2024-championship',
    year: '2024',
    badge: 'Trichy',
    content: '5th Tamil Nadu Sports Yogasana Championship — Second Place',
  },
  {
    id: '2025-grandmaster',
    year: '2025',
    badge: 'Karur',
    content: 'Yoga Grand Master Award — TN Sports Yoga Foundation',
  },
];

export default function Timeline({
  title = "Founder's Recognitions & Milestones",
  periodLabel = '2020 – 2026',
  textColor = '#075B32',
  mutedTextColor = '#1E3A2A',
  activeColor = '#00843D',
  backgroundColor = '#FFF8E5',
  imageUrl = '/uploads/custom/1796394246112-286833a5d057-whatsapp-image-2026-12-04-at-7-14-29-pm.jpg',
  imageAlt = 'Agilam Yoga Centre founder and recognitions',
  topItems = defaultTopJourneyData,
  bottomItems = defaultBottomJourneyData,
  ctaLabel = 'Explore All Achievements',
  ctaHref = '/achievements',
  duration,
  scrollDuration = 1.2,
}: TimelineProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const wholeSliderRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const animationDuration = duration ?? scrollDuration;
  const normalizedDuration = Math.max(0.2, animationDuration);
  const sectionStyle: CSSProperties = {
    color: textColor,
    backgroundColor,
  };
  const activeStyle: CSSProperties = {
    backgroundColor: activeColor,
  };
  const mutedTextStyle: CSSProperties = {
    color: mutedTextColor,
  };

  const allJourneyItems = [...topItems, ...bottomItems].sort((a, b) => {
    const yearDiff = Number(a.year) - Number(b.year);
    if (yearDiff !== 0) return yearDiff;
    if (a.month && b.month) return monthOrder[a.month] - monthOrder[b.month];
    return 0;
  });
  const itemsKey = allJourneyItems.map((i) => `${i.id}:${i.content}`).join('|');

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const isMobile = window.innerWidth < 600;
      const slidePercent = isMobile ? -57 : -65;
      const lineWidth = isMobile ? '65%' : '98%';
      const lineStart = isMobile ? 'top 30%' : 'top 25%';
      const slideEnd = isMobile ? '82% 50%' : '92% bottom';
      const lineEnd = isMobile ? '80% 50%' : '92% bottom';

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: slideEnd,
          scrub: true,
        },
        defaults: {
          ease: 'none',
        },
      });

      tl.fromTo(
        wholeSliderRef.current,
        { xPercent: 0 },
        { xPercent: slidePercent },
      );

      if (reducedMotion) {
        gsap.set('.journey-line', { width: lineWidth });
        return;
      }

      gsap.to('.journey-line', {
        width: lineWidth,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: lineStart,
          end: lineEnd,
          scrub: true,
        },
      });
    },
    { dependencies: [reducedMotion], scope: sectionRef },
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const items = allJourneyItems;

      if (reducedMotion) {
        items.forEach((item) => {
          gsap.set(`.jl-${item.id}`, { scaleY: 1 });
          gsap.set(`.jd-${item.id}`, { scale: 1 });
          gsap.set(`.title-${item.id}`, { opacity: 1, clearProps: 'transform' });
          gsap.set(`.description-${item.id}`, {
            opacity: 1,
            clearProps: 'transform',
          });
        });
        return;
      }

      items.forEach((item) => {
        gsap.set(`.jl-${item.id}`, {
          scaleY: 0,
          transformOrigin: 'bottom bottom',
        });
        gsap.set(`.jd-${item.id}`, { scale: 0 });
        gsap.set(`.title-${item.id}`, { opacity: 1 });
        gsap.set(`.description-${item.id}`, { opacity: 1 });
      });

      const titleSplits: Partial<Record<string, SplitTextInstance>> = {};
      const descriptionSplits: Partial<Record<string, SplitTextInstance>> = {};

      items.forEach((item) => {
        titleSplits[item.id] = new SplitText(`.title-${item.id}`, {
          type: 'chars, words, lines',
          mask: 'lines',
        });

        descriptionSplits[item.id] = new SplitText(`.description-${item.id}`, {
          type: 'chars, words, lines',
          mask: 'lines',
        });
      });

      const createItemTimeline = (
        item: TimelineJourneyItem,
        startPos: number,
        endPos: number,
      ) => {
        const lineSelector = `.jl-${item.id}`;
        const dotSelector = `.jd-${item.id}`;
        const titleLines = titleSplits[item.id]?.lines || [];
        const descriptionLines = descriptionSplits[item.id]?.lines || [];

        const isTop = topItems.some((topItem) => topItem.id === item.id);
        if (!isTop) {
          gsap.set(lineSelector, { transformOrigin: 'top top' });
        }

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: `${startPos}% 30%`,
            end: `${endPos}% 50%`,
            scrub: true,
          },
        });

        timeline
          .to(lineSelector, {
            scaleY: 1,
            duration: normalizedDuration * 0.4,
          })
          .to(
            dotSelector,
            {
              scale: 1,
              duration: normalizedDuration * 0.4,
            },
            '<',
          )
          .fromTo(
            titleLines,
            { y: 100 },
            {
              y: 0,
              delay: -0.8 * normalizedDuration,
              duration: normalizedDuration,
              stagger: 0.02,
              ease: 'power2.out',
            },
          )
          .fromTo(
            descriptionLines,
            { y: 100 },
            {
              y: 0,
              duration: normalizedDuration,
              stagger: 0.02,
              ease: 'power2.out',
            },
            '<',
          );

        return timeline;
      };

      const positions: ReadonlyArray<readonly [number, number]> =
        window.innerWidth < 600
          ? [
              [22, 32],
              [28, 38],
              [36, 46],
              [45, 55],
              [52, 62],
              [60, 70],
              [69, 79],
            ]
          : [
              [6, 26],
              [16, 36],
              [26, 46],
              [35, 55],
              [45, 65],
              [55, 75],
              [65, 85],
            ];

      items.forEach((item, index) => {
        const pos = positions[index] || [65, 85];
        createItemTimeline(item, pos[0], pos[1]);
      });

      const handleResize = () => {
        ScrollTrigger.refresh();
      };

      window.addEventListener('resize', handleResize);

      return () => {
        Object.values(titleSplits).forEach((split) => split?.revert?.());
        Object.values(descriptionSplits).forEach((split) => split?.revert?.());
        window.removeEventListener('resize', handleResize);
      };
    },
    { dependencies: [normalizedDuration, reducedMotion, itemsKey], scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="relative h-[200vw] w-full max-[600px]:h-[400vh]"
      style={sectionStyle}
    >
      <div className="sticky top-[0%] h-screen w-screen overflow-hidden pt-[8%] max-[600px]:top-[5%]">
        <div
          ref={wholeSliderRef}
          className="mr-[2vw] flex h-[32vw] w-[240vw] items-center gap-[5vw] px-[5vw] max-[600px]:h-[80vh] max-[600px]:w-[800vw] max-[600px]:px-[7vw]"
        >
          <div className="h-full w-[30vw] overflow-hidden rounded-[1.25vw] shadow-lg max-[600px]:h-[65vw] max-[600px]:w-[85vw] max-[600px]:rounded-[5vw]">
            <img
              src={imageUrl}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="relative h-full w-full">
            <div className="absolute left-0 top-[49%] flex h-fit w-full -translate-y-1/2 items-center">
              <div
                className="h-[.8vw] w-[.8vw] rounded-full max-[600px]:h-[2vw] max-[600px]:w-[2vw]"
                style={activeStyle}
              />
              <div
                className="journey-line h-px w-[0%] rounded-full"
                style={activeStyle}
              />
              <div
                className="h-[.8vw] w-[.8vw] rounded-full max-[600px]:h-[2vw] max-[600px]:w-[2vw]"
                style={activeStyle}
              />
            </div>

            <div className="flex h-1/2 w-full items-center justify-start gap-[.5vw]">
              <div className="h-full w-[22%] pt-[2vw] max-[600px]:h-fit max-[600px]:pt-[5vw]">
                <h2 className="font-serif-display w-[80%] text-[2.8vw] font-semibold leading-[0.98] text-[#075B32] max-[600px]:text-[8vw]">
                  {title}
                </h2>
              </div>

              <div className="flex h-full w-full gap-x-[15vw] max-[600px]:gap-x-[40vw]">
                {topItems.map((item) => (
                  <div
                    key={`top-${item.id}`}
                    className="relative h-full w-[30vw] px-[3vw] max-[600px]:flex max-[600px]:w-[70vw] max-[600px]:flex-col max-[600px]:px-[7vw]"
                  >
                    <div className="absolute bottom-0 left-0 top-0 h-full w-full">
                      <div
                        className={`relative aspect-square size-[1vw] -translate-x-1/2 rounded-full max-[600px]:size-[2.5vw] jd-${item.id}`}
                        style={activeStyle}
                      />
                      <div
                        className={`h-[94%] w-px origin-bottom rounded-full jl-${item.id}`}
                        style={activeStyle}
                      />
                    </div>

                    <div className="mt-[-1vw] space-y-[0.8vw] max-[600px]:mt-[-2vw]">
                      <h4
                        className={`font-serif-display title-${item.id} text-[2.5vw] font-semibold leading-none text-[#075B32] max-[600px]:text-[6.4vw]`}
                      >
                        {item.year} {item.badge ? `· ${item.badge}` : item.month}
                      </h4>
                      <p
                        className={`description-${item.id} w-[95%] text-[1.45vw] leading-[1.2] max-[600px]:w-[95%] max-[600px]:text-[4.6vw]`}
                        style={mutedTextStyle}
                      >
                        {item.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex h-1/2 w-full items-center justify-start">
              <div className="h-full w-[34%] pt-[2vw] max-[600px]:w-[30%] max-[600px]:pt-[5vw]">
                <p
                  className="text-[1.65vw] font-semibold leading-none max-[600px]:text-[4.2vw]"
                  style={mutedTextStyle}
                >
                  {periodLabel}
                </p>
                {ctaHref && (
                  <Link
                    to={ctaHref}
                    className="mt-[1.4vw] inline-flex items-center gap-2 rounded-full bg-[#00843D] px-[1.4vw] py-[0.65vw] text-[1.05vw] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#075B32] max-[600px]:mt-4 max-[600px]:px-4 max-[600px]:py-2 max-[600px]:text-xs"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="h-[1.1vw] w-[1.1vw] max-[600px]:h-3.5 max-[600px]:w-3.5" />
                  </Link>
                )}
              </div>

              <div className="ml-[7vw] flex h-full w-full gap-x-[20vw] max-[600px]:ml-[7vw] max-[600px]:gap-x-[40vw]">
                {bottomItems.map((item) => (
                  <div
                    key={`bottom-${item.id}`}
                    className="relative h-full w-[25vw] px-[3vw] max-[600px]:w-[70vw] max-[600px]:px-[7vw]"
                  >
                    <div className="absolute bottom-[-1%] left-0 h-full w-full">
                      <div
                        className={`h-[94%] w-px origin-top rounded-full max-[600px]:h-full jl-${item.id}`}
                        style={activeStyle}
                      />
                      <div
                        className={`relative aspect-square w-auto size-[1vw] -translate-x-1/2 rounded-full max-[600px]:size-[2.5vw] jd-${item.id}`}
                        style={activeStyle}
                      />
                    </div>

                    <div className="flex h-full w-full flex-col justify-end space-y-[0.8vw]">
                      <h4
                        className={`font-serif-display title-${item.id} text-[2.5vw] font-semibold leading-none text-[#075B32] max-[600px]:text-[6.4vw]`}
                      >
                        {item.year} {item.badge ? `· ${item.badge}` : item.month}
                      </h4>
                      <p
                        className={`description-${item.id} w-[95%] text-[1.45vw] leading-[1.2] max-[600px]:w-[95%] max-[600px]:text-[4.6vw]`}
                        style={mutedTextStyle}
                      >
                        {item.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
