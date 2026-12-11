import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { AcademyLogo } from './AcademyLogo';
import { BotanicalCorner, KolamDivider } from './OrnamentMotifs';

type BlinkStage = 'opening' | 'closing-blink' | 'revealing' | 'done';

interface SplashMeta {
  title: string;
  tamil: string;
  subtitle: string;
}

const ROUTE_SPLASH_META: Record<string, SplashMeta> = {
  '/': {
    title: 'AGILAM YOGA CENTRE',
    tamil: 'அகிலம் யோகா மையம் · Ariyalur',
    subtitle: 'Discover the Art of Yoga · Embrace Tradition',
  },
  '/about': {
    title: 'ABOUT AGILAM & FOUNDER',
    tamil: 'எங்களைப் பற்றி · நிறுவனர்',
    subtitle: 'Traditional Learning · Personal Growth',
  },
  '/programs': {
    title: 'OUR CORE PROGRAMS',
    tamil: 'பயிற்சித் திட்டங்கள்',
    subtitle: 'Yoga · Silambam · Thirukkural · Handwriting · Keyboard',
  },
  '/achievements': {
    title: 'ACHIEVEMENTS & RECORDS',
    tamil: 'சாதனைகள் மற்றும் விருதுகள்',
    subtitle: '2020 – 2026 Verified Milestones',
  },
  '/gallery': {
    title: 'PHOTO GALLERY',
    tamil: 'புகைப்படத் தொகுப்பு',
    subtitle: 'Our Activities, Events & Memories',
  },
  '/contact': {
    title: 'CONTACT & BOOKING',
    tamil: 'தொடர்பு & முன்பதிவு',
    subtitle: 'Agilam Yoga Centre · Ariyalur',
  },
};

export function SplashScreen({
  pathname = '/',
  isRouteChange = false,
  onComplete,
}: {
  pathname?: string;
  isRouteChange?: boolean;
  onComplete: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<BlinkStage>('opening');
  const timersRef = useRef<number[]>([]);
  const completedRef = useRef(false);

  const normalizedPath = pathname === '/founder' ? '/about' : pathname;
  const meta = ROUTE_SPLASH_META[normalizedPath] || ROUTE_SPLASH_META['/'];
  const holdDurationMs = isRouteChange ? 1050 : 1650;

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setStage('done');
    onComplete();
  }, [onComplete]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const triggerExit = useCallback(() => {
    clearAllTimers();
    if (prefersReducedMotion) {
      setStage('revealing');
      timersRef.current.push(window.setTimeout(finish, 260));
      return;
    }
    setStage('closing-blink');
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('revealing');
      }, 210),
    );
    timersRef.current.push(window.setTimeout(finish, 620));
  }, [clearAllTimers, finish, prefersReducedMotion]);

  // Lock body scroll while splash is visible
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Auto-advance blink sequence
  useEffect(() => {
    if (prefersReducedMotion) {
      timersRef.current.push(
        window.setTimeout(() => {
          setStage('revealing');
        }, isRouteChange ? 450 : 700),
      );
      timersRef.current.push(window.setTimeout(finish, isRouteChange ? 720 : 1000));
      return clearAllTimers;
    }

    timersRef.current.push(window.setTimeout(triggerExit, holdDurationMs));
    return clearAllTimers;
  }, [clearAllTimers, finish, holdDurationMs, isRouteChange, prefersReducedMotion, triggerExit]);

  if (stage === 'done') return null;

  const showSplashContent =
    Boolean(prefersReducedMotion) || stage === 'opening' || stage === 'closing-blink';

  const getEyelidAnimate = () => {
    if (prefersReducedMotion) {
      return { opacity: 0 };
    }
    if (stage === 'opening') {
      return {
        scaleY: [1, 0.08, 0.56, 0],
      };
    }
    if (stage === 'closing-blink') {
      return { scaleY: 1 };
    }
    return { scaleY: 0 };
  };

  const getEyelidTransition = () => {
    if (prefersReducedMotion) {
      return { duration: 0.25 };
    }
    if (stage === 'opening') {
      return {
        duration: isRouteChange ? 0.58 : 0.72,
        times: [0, 0.36, 0.58, 1],
        ease: 'easeInOut' as const,
      };
    }
    if (stage === 'closing-blink') {
      return {
        duration: 0.19,
        ease: [0.4, 0, 0.2, 1] as const,
      };
    }
    return {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1] as const,
    };
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      role="status"
      aria-label={`Loading ${meta.title}`}
    >
      {/* Branded Splash Canvas */}
      {showSplashContent && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 1 }}
          animate={{ opacity: stage === 'revealing' ? 0 : 1 }}
          transition={{ duration: 0.24 }}
          className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#075B32] via-[#064E2B] to-[#04391F] px-6 text-center text-[#FFF8E5]"
        >
          {/* Ambient Golden Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(255, 211, 78, 0.16) 0%, rgba(7, 91, 50, 0) 62%)',
            }}
          />

          <BotanicalCorner className="pointer-events-none absolute -left-6 -top-6 h-36 w-36 text-[#FFD34E]/15 sm:h-48 sm:w-48" />
          <BotanicalCorner className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 rotate-180 text-[#FFD34E]/15 sm:h-48 sm:w-48" />

          {/* Center Emblem & Typography */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              delay: isRouteChange ? 0.08 : 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 flex max-w-2xl flex-col items-center"
          >
            <div className="relative flex items-center justify-center rounded-full bg-[#075B32]/85 p-2 shadow-2xl shadow-black/30">
              <AcademyLogo variant="login" />
            </div>

            <p className="font-tamil mt-5 text-base font-medium tracking-wider text-[#FFD34E] sm:text-lg">
              {meta.tamil}
            </p>

            <h1 className="font-serif-display mt-2 text-4xl font-semibold tracking-wider text-[#FFF8E5] sm:text-6xl">
              {meta.title}
            </h1>

            <p className="mt-3 text-sm font-medium uppercase tracking-[0.2em] text-[#FFF8E5]/85 sm:text-base">
              {meta.subtitle}
            </p>

            <div className="mt-4 w-48">
              <KolamDivider />
            </div>

            {/* Subtle breath progress bar */}
            <div className="mt-2 h-0.5 w-48 overflow-hidden rounded-full bg-[#FFF8E5]/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.5 : holdDurationMs / 1000,
                  ease: 'easeInOut',
                }}
                className="h-full w-full origin-left rounded-full bg-[#FFD34E]"
              />
            </div>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#04391F]/70 px-4 py-1.5 text-xs text-[#FFF8E5]/90 sm:text-sm">
              <ShieldCheck className="h-4 w-4 text-[#FFD34E]" />
              <span>Registered by Agilam Charitable Trust</span>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Top Eyelid Shutter (Blink Effect) */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { scaleY: 1 }}
        animate={getEyelidAnimate()}
        transition={getEyelidTransition()}
        className="pointer-events-none fixed left-0 right-0 top-0 z-30 h-1/2 origin-top bg-[#04391F]"
      />

      {/* Bottom Eyelid Shutter (Blink Effect) */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { scaleY: 1 }}
        animate={getEyelidAnimate()}
        transition={getEyelidTransition()}
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 h-1/2 origin-bottom bg-[#04391F]"
      />
    </div>
  );
}
