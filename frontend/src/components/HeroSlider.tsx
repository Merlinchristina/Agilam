import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, ShieldCheck } from 'lucide-react';
import { resolveMediaAssetUrl } from '../lib/api';
import { sanitizeSafeHref } from '../lib/url';
import type { HeroSlideItem, SiteSettings } from '../types';
import { AcademyLogo } from './AcademyLogo';
import { LotusMark, OrganicWaveSeparator } from './OrnamentMotifs';

const HERO_AUTOPLAY_MS = 4500;

interface SlideFontTheme {
  headingColor: string;
  subheadingColor: string;
  bodyColor: string;
  brandTitleColor: string;
  brandSubtitleColor: string;
  trustTitleColor: string;
  trustStrongColor: string;
  dotActiveColor: string;
  dotInactiveColor: string;
  scrimHorizontal: string;
  scrimVertical: string;
}

const DEFAULT_LIGHT_THEME: SlideFontTheme = {
  headingColor: '#075B32',
  subheadingColor: '#00843D',
  bodyColor: '#1E3A2A',
  brandTitleColor: '#075B32',
  brandSubtitleColor: '#00843D',
  trustTitleColor: '#075B32',
  trustStrongColor: '#075B32',
  dotActiveColor: '#00843D',
  dotInactiveColor: 'rgba(7, 91, 50, 0.30)',
  scrimHorizontal:
    'linear-gradient(to right, rgba(255,248,229,0.78) 0%, rgba(255,248,229,0.52) 48%, rgba(255,248,229,0.08) 100%)',
  scrimVertical:
    'linear-gradient(to top, rgba(255,248,229,0.42) 0%, transparent 55%, rgba(255,248,229,0.18) 100%)',
};

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return [h, s, l];
}

/**
 * Samples pixel data from a loaded hero image (focused on the left text region +
 * overall dominant hue) and derives crisp, high-contrast typography colors and
 * matching atmospheric scrims unique to that photograph.
 */
function extractSlideFontTheme(img: HTMLImageElement): SlideFontTheme {
  try {
    const w = 24;
    const h = 16;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return DEFAULT_LIGHT_THEME;

    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    let leftLumaSum = 0;
    let leftR = 0;
    let leftG = 0;
    let leftB = 0;
    let leftCount = 0;

    let totalR = 0;
    let totalG = 0;
    let totalB = 0;
    let totalCount = 0;

    // Hue accumulation weighted by saturation for dominant color
    let sinSum = 0;
    let cosSum = 0;
    let satWeightSum = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        totalR += r;
        totalG += g;
        totalB += b;
        totalCount++;

        const [hue, sat, lig] = rgbToHsl(r, g, b);
        if (sat > 0.14 && lig > 0.08 && lig < 0.92) {
          const weight = sat * (1 - Math.abs(lig - 0.5));
          const rad = (hue * Math.PI) / 180;
          sinSum += Math.sin(rad) * weight;
          cosSum += Math.cos(rad) * weight;
          satWeightSum += weight;
        }

        // Left half behind typography
        if (x < 13 && y >= 2 && y <= 14) {
          const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          leftLumaSum += luma;
          leftR += r;
          leftG += g;
          leftB += b;
          leftCount++;
        }
      }
    }

    const leftLuma = leftCount > 0 ? leftLumaSum / leftCount : 160;
    const lR = leftCount > 0 ? leftR / leftCount : 240;
    const lG = leftCount > 0 ? leftG / leftCount : 235;
    const lB = leftCount > 0 ? leftB / leftCount : 220;

    const avgHue =
      satWeightSum > 0.05
        ? ((Math.atan2(sinSum / satWeightSum, cosSum / satWeightSum) * 180) / Math.PI + 360) % 360
        : 145;

    // Dark or deeply colored background -> crisp light luminous font palette
    if (leftLuma < 142) {
      const darkR = Math.round(lR * 0.24);
      const darkG = Math.round(lG * 0.24);
      const darkB = Math.round(lB * 0.24);
      const accentHue = satWeightSum > 0.15 ? Math.round((avgHue + 35) % 360) : 45;
      const lightSub = `hsl(${accentHue}, 92%, 74%)`;

      return {
        headingColor: '#FFFFFF',
        subheadingColor: lightSub,
        bodyColor: 'rgba(255, 250, 240, 0.95)',
        brandTitleColor: '#FFFFFF',
        brandSubtitleColor: lightSub,
        trustTitleColor: '#FFFFFF',
        trustStrongColor: lightSub,
        dotActiveColor: lightSub,
        dotInactiveColor: 'rgba(255, 250, 240, 0.42)',
        scrimHorizontal: `linear-gradient(to right, rgba(${darkR},${darkG},${darkB},0.80) 0%, rgba(${darkR},${darkG},${darkB},0.52) 48%, rgba(${darkR},${darkG},${darkB},0.08) 100%)`,
        scrimVertical: `linear-gradient(to top, rgba(${darkR},${darkG},${darkB},0.52) 0%, transparent 55%, rgba(${darkR},${darkG},${darkB},0.25) 100%)`,
      };
    }

    // Light / bright background -> rich deep font palette harmonic with the image's hue
    let headingH = Math.round(avgHue);
    let subH = Math.round(avgHue);
    if (avgHue >= 38 && avgHue <= 78) {
      // Golden yellow wall -> rich botanical forest green + emerald
      headingH = 150;
      subH = 148;
    } else if (avgHue < 38 || avgHue > 325) {
      // Warm orange / saffron / terracotta -> deep mahogany-crimson + warm amber-bronze
      headingH = Math.round(avgHue < 38 ? 8 : avgHue);
      subH = Math.round(avgHue < 38 ? 28 : 150);
    } else if (avgHue > 78 && avgHue <= 185) {
      // Green / teal -> deep forest emerald + vivid gold-olive contrast
      headingH = Math.round(avgHue);
      subH = 148;
    } else {
      // Cool blue / slate -> deep sapphire indigo + emerald/teal accent
      headingH = Math.round(avgHue);
      subH = Math.round((avgHue + 330) % 360);
    }

    const avgR = totalCount > 0 ? totalR / totalCount : 255;
    const avgG = totalCount > 0 ? totalG / totalCount : 248;
    const avgB = totalCount > 0 ? totalB / totalCount : 229;

    const veilR = Math.round(Math.min(255, avgR * 0.25 + 190));
    const veilG = Math.round(Math.min(255, avgG * 0.25 + 186));
    const veilB = Math.round(Math.min(255, avgB * 0.25 + 174));

    const deepHeading = `hsl(${headingH}, 74%, 19%)`;
    const richSub = `hsl(${subH}, 80%, 30%)`;

    return {
      headingColor: deepHeading,
      subheadingColor: richSub,
      bodyColor: '#17251D',
      brandTitleColor: deepHeading,
      brandSubtitleColor: richSub,
      trustTitleColor: deepHeading,
      trustStrongColor: deepHeading,
      dotActiveColor: richSub,
      dotInactiveColor: `hsla(${headingH}, 55%, 24%, 0.30)`,
      scrimHorizontal: `linear-gradient(to right, rgba(${veilR},${veilG},${veilB},0.78) 0%, rgba(${veilR},${veilG},${veilB},0.50) 48%, rgba(${veilR},${veilG},${veilB},0.06) 100%)`,
      scrimVertical: `linear-gradient(to top, rgba(${veilR},${veilG},${veilB},0.42) 0%, transparent 55%, rgba(${veilR},${veilG},${veilB},0.18) 100%)`,
    };
  } catch {
    return DEFAULT_LIGHT_THEME;
  }
}

/** Branded Golden Yellow & Bright Green fallback card when a slide has no uploaded photo. */
export function SlideFallbackVisual({
  introLabel,
  tamilName,
  heading,
}: {
  introLabel?: string | null;
  tamilName?: string | null;
  heading: string;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#075B32] via-[#00843D] to-[#075B32] p-8 text-center text-[#FFF8E5]">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#FFD34E]/60 bg-[#075B32]/60 text-[#FFD34E]">
        <LotusMark className="h-9 w-9" />
      </div>
      <p className="font-serif-display mt-4 text-2xl font-semibold text-[#FFFFFF] sm:text-3xl">
        {introLabel || heading}
      </p>
      {tamilName && (
        <p className="font-tamil mt-1.5 text-sm font-medium text-[#FFD34E] sm:text-base">
          {tamilName}
        </p>
      )}
      <span className="mt-4 inline-block rounded-full bg-[#075B32]/70 px-4 py-1.5 text-sm font-medium tracking-wider text-[#FFF8E5]/95">
        Agilam Yoga Centre · Ariyalur
      </span>
    </div>
  );
}

function SlideCta({
  text,
  url,
  variant,
}: {
  text: string;
  url: string;
  variant: 'primary' | 'secondary';
}) {
  const safeUrl = sanitizeSafeHref(url);
  if (!text.trim() || !safeUrl) return null;
  const isExternal = safeUrl.startsWith('http://') || safeUrl.startsWith('https://');
  const className =
    variant === 'primary'
      ? 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#00843D] px-7 py-3.5 text-base font-semibold tracking-wide text-[#FFFFFF] shadow-sm transition-colors duration-200 hover:bg-[#075B32]'
      : 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-7 py-3.5 text-base font-semibold tracking-wide text-[#075B32] shadow-sm transition-colors duration-200 hover:bg-[#FFD34E]/45';

  const icon =
    variant === 'primary' ? (
      <ArrowRight className="h-4 w-4 shrink-0" />
    ) : (
      <Calendar className="h-4 w-4 shrink-0 text-[#00843D]" />
    );

  if (isExternal) {
    return (
      <a href={safeUrl} target="_blank" rel="noopener noreferrer" className={className}>
        {variant === 'secondary' && icon}
        <span>{text}</span>
        {variant === 'primary' && icon}
      </a>
    );
  }

  return (
    <Link to={safeUrl} className={className}>
      {variant === 'secondary' && icon}
      <span>{text}</span>
      {variant === 'primary' && icon}
    </Link>
  );
}

export function HeroSlider({
  slides,
  fallbackSettings,
}: {
  slides: HeroSlideItem[];
  fallbackSettings?: SiteSettings;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualResetKey, setManualResetKey] = useState(0);
  const [slideThemes, setSlideThemes] = useState<Record<string, SlideFontTheme>>({});
  const touchStartX = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  // Fallback synthetic slide if admin disabled/drafted all slides
  const effectiveSlides: HeroSlideItem[] =
    slides.length > 0
      ? slides
      : [
          {
            id: 'fallback-hero',
            intro_label: 'Yoga Training',
            tamil_name: 'யோகப் பயிற்சி',
            heading:
              fallbackSettings?.hero_headline || 'Find Your Strength. Discover Your Balance.',
            description:
              fallbackSettings?.hero_subheadline ||
              'Where ancient wisdom meets modern discipline. Experience yoga, movement and traditional arts at Agilam Yoga Centre.',
            desktop_image_id: fallbackSettings?.hero_image_id || null,
            desktop_image:
              fallbackSettings?.hero_image && !fallbackSettings.hero_image.is_placeholder
                ? fallbackSettings.hero_image
                : null,
            mobile_image_id: null,
            mobile_image: null,
            image_position: 'center center',
            primary_cta_text: fallbackSettings?.hero_cta_primary || 'Explore Our Programs',
            primary_cta_url: '/programs',
            secondary_cta_text: fallbackSettings?.hero_cta_secondary || 'Book a Class',
            secondary_cta_url: '/contact#booking',
            display_order: 1,
            is_active: true,
            status: 'published',
            created_at: '',
            updated_at: '',
          },
        ];

  useEffect(() => {
    if (activeIndex >= effectiveSlides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, effectiveSlides.length]);

  // Analyze active Slide 0 immediately for instant LCP, then stagger preload Slides 1..N asynchronously
  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    const analyzeSlide = (s: HeroSlideItem, priority: boolean) => {
      const asset =
        (s.desktop_image && !s.desktop_image.is_placeholder && s.desktop_image) ||
        (s.mobile_image && !s.mobile_image.is_placeholder && s.mobile_image) ||
        null;
      if (!asset) return;

      const img = new Image();
      img.decoding = priority ? 'sync' : 'async';
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        const theme = extractSlideFontTheme(img);
        setSlideThemes((prev) => ({ ...prev, [s.id]: theme }));
      };
      img.src = resolveMediaAssetUrl(asset);

      if (s.mobile_image && !s.mobile_image.is_placeholder && s.mobile_image !== asset) {
        const mob = new Image();
        mob.decoding = 'async';
        mob.src = resolveMediaAssetUrl(s.mobile_image);
      }
    };

    if (effectiveSlides[0]) {
      analyzeSlide(effectiveSlides[0], true);
    }

    effectiveSlides.slice(1).forEach((s, idx) => {
      const t = window.setTimeout(() => {
        if (!cancelled) analyzeSlide(s, false);
      }, 280 + idx * 260);
      timers.push(t);
    });

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [effectiveSlides]);

  // Continuous automatic carousel interval
  useEffect(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (effectiveSlides.length <= 1) {
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % effectiveSlides.length);
    }, HERO_AUTOPLAY_MS);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [effectiveSlides.length, manualResetKey]);

  const goManualNext = useCallback(() => {
    if (effectiveSlides.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % effectiveSlides.length);
    setManualResetKey((k) => k + 1);
  }, [effectiveSlides.length]);

  const goManualPrev = useCallback(() => {
    if (effectiveSlides.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + effectiveSlides.length) % effectiveSlides.length);
    setManualResetKey((k) => k + 1);
  }, [effectiveSlides.length]);

  const goManualIndex = useCallback(
    (idx: number) => {
      if (effectiveSlides.length <= 1) return;
      setActiveIndex(idx);
      setManualResetKey((k) => k + 1);
    },
    [effectiveSlides.length],
  );

  const currentSlide = effectiveSlides[activeIndex] || effectiveSlides[0];
  const activeTheme = slideThemes[currentSlide.id] || DEFAULT_LIGHT_THEME;

  // Only render genuine admin-uploaded photographs; never display stock/seed placeholder assets
  const desktopImg =
    currentSlide.desktop_image && !currentSlide.desktop_image.is_placeholder
      ? currentSlide.desktop_image
      : null;
  const mobileImg =
    currentSlide.mobile_image && !currentSlide.mobile_image.is_placeholder
      ? currentSlide.mobile_image
      : null;
  const customImgStyle =
    currentSlide.image_position && currentSlide.image_position !== 'center center'
      ? { objectPosition: currentSlide.image_position }
      : undefined;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (effectiveSlides.length <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goManualNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goManualPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null || effectiveSlides.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goManualNext();
      else goManualPrev();
    }
  };

  return (
    <section
      className="relative flex min-h-[82svh] w-full flex-col justify-between overflow-hidden bg-[#FFF8E5] focus:outline-none sm:min-h-[88svh] lg:min-h-[90vh]"
      aria-roledescription="carousel"
      aria-label="Agilam Yoga Centre Highlights"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Full-Bleed Hero Auto-Slider Covering Entire Section Behind Text */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#FFF8E5]">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={currentSlide.id}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full"
          >
            {desktopImg || mobileImg ? (
              <>
                {mobileImg && (
                  <img
                    src={resolveMediaAssetUrl(mobileImg)}
                    alt={mobileImg.alt_text || currentSlide.heading}
                    fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
                    decoding={activeIndex === 0 ? 'sync' : 'async'}
                    className="h-full w-full object-cover object-[center_14%] md:hidden"
                  />
                )}
                {desktopImg && (
                  <img
                    src={resolveMediaAssetUrl(desktopImg)}
                    alt={desktopImg.alt_text || currentSlide.heading}
                    style={customImgStyle}
                    fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
                    decoding={activeIndex === 0 ? 'sync' : 'async'}
                    className={`h-full w-full object-cover object-[center_14%] ${
                      mobileImg ? 'hidden md:block' : 'block'
                    }`}
                  />
                )}
                {!desktopImg && mobileImg && (
                  <img
                    src={resolveMediaAssetUrl(mobileImg)}
                    alt={mobileImg.alt_text || currentSlide.heading}
                    style={customImgStyle}
                    decoding="async"
                    className="hidden h-full w-full object-cover object-[center_14%] md:block"
                  />
                )}
              </>
            ) : (
              <SlideFallbackVisual
                introLabel={currentSlide.intro_label}
                tamilName={currentSlide.tamil_name}
                heading={currentSlide.heading}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Image-matched atmospheric gradient scrims */}
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{ background: activeTheme.scrimHorizontal }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{ background: activeTheme.scrimVertical }}
          aria-hidden="true"
        />
      </div>

      {/* Foreground Brand, Adaptive-Color Hero Copy & Pagination Dots */}
      <div className="relative z-10 flex flex-1 flex-col justify-between px-4 pb-16 pt-5 sm:px-8 sm:pb-20 sm:pt-7 lg:px-14 lg:pb-24 lg:pt-8 xl:px-20">
        {/* Brand mark row (clear of top-right scaling hamburger button) */}
        <div className="flex items-center pr-16">
          <Link
            to="/"
            aria-label="Agilam Yoga Centre Home"
            className="group inline-flex items-center gap-3.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00843D]"
          >
            <AcademyLogo variant="header" />
            {fallbackSettings?.academy_logo?.url && (
              <div className="leading-tight">
                <span
                  className="font-serif-display block text-xl font-semibold tracking-wider transition-colors duration-700 sm:text-2xl"
                  style={{ color: activeTheme.brandTitleColor }}
                >
                  AGILAM YOGA CENTRE
                </span>
                <span
                  className="font-tamil block text-xs font-semibold tracking-wide transition-colors duration-700 sm:text-sm"
                  style={{ color: activeTheme.brandSubtitleColor }}
                >
                  அகிலம் யோகா மையம் · Ariyalur
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Main Hero Typography & Actions adapted to current slide's palette */}
        <div className="my-auto max-w-xl py-8 sm:py-10 lg:max-w-2xl">
          <div className="flex flex-col justify-center space-y-5">
            <div className="space-y-3">
              <h1
                className="heading-hero break-words transition-colors duration-700"
                style={{ color: activeTheme.headingColor }}
              >
                Agilam Yoga Centre
              </h1>
              <p
                className="font-serif-display text-2xl font-semibold leading-snug transition-colors duration-700 sm:text-3xl lg:text-4xl"
                style={{ color: activeTheme.subheadingColor }}
              >
                Discover the Art of Yoga. Embrace the Wisdom of Tradition.
              </p>
            </div>

            <p
              className="max-w-xl text-fluid-body leading-relaxed transition-colors duration-700"
              style={{ color: activeTheme.bodyColor }}
            >
              Explore the timeless practices of yoga, traditional Silambam, Tamil literature,
              creative learning and personal development through guided instruction and authentic
              teaching.
            </p>

            <div className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <SlideCta
                text="Explore Our Programs"
                url="/programs"
                variant="primary"
              />
              <SlideCta
                text="Book a Class"
                url="/contact#booking"
                variant="secondary"
              />
            </div>

            {/* Official Trust Registration details — clean borderless text */}
            <div
              className="flex flex-col gap-1.5 pt-2 text-sm transition-colors duration-700 sm:text-base"
              style={{ color: activeTheme.bodyColor }}
            >
              <span
                className="inline-flex items-center gap-2 font-semibold transition-colors duration-700"
                style={{ color: activeTheme.trustTitleColor }}
              >
                <ShieldCheck
                  className="h-4 w-4 shrink-0 transition-colors duration-700"
                  style={{ color: activeTheme.subheadingColor }}
                />
                <span>Registered by Agilam Charitable Trust</span>
              </span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-6">
                <span>
                  Trust Reg:{' '}
                  <strong
                    className="select-all font-mono transition-colors duration-700"
                    style={{ color: activeTheme.trustStrongColor }}
                  >
                    BK 4/16/2019
                  </strong>
                </span>
                <span aria-hidden="true" style={{ color: activeTheme.subheadingColor, opacity: 0.55 }}>
                  |
                </span>
                <span>
                  NGO ID:{' '}
                  <strong
                    className="select-all font-mono transition-colors duration-700"
                    style={{ color: activeTheme.trustStrongColor }}
                  >
                    TN/2022/0314258
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Pagination Dots */}
        {effectiveSlides.length > 1 ? (
          <div
            className="flex items-center justify-center gap-2.5 pt-2"
            role="tablist"
            aria-label="Slide selector"
          >
            {effectiveSlides.map((slide, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Go to slide ${idx + 1}: ${slide.heading}`}
                  onClick={() => goManualIndex(idx)}
                  style={{
                    backgroundColor: isSelected
                      ? activeTheme.dotActiveColor
                      : activeTheme.dotInactiveColor,
                  }}
                  className={`h-2.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00843D] ${
                    isSelected ? 'w-9' : 'w-2.5'
                  }`}
                />
              );
            })}
          </div>
        ) : (
          <div />
        )}
      </div>

      {/* Organic Wave Transition into About Section */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10">
        <OrganicWaveSeparator topColor="transparent" bottomColor="#FFFFFF" />
      </div>
    </section>
  );
}
