"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface FeatureStepItem {
  step: string;
  title: string;
  content: string;
  image: string;
  alt?: string;
  icon?: ReactNode;
}

export interface FeatureStepsProps {
  features: FeatureStepItem[];
  className?: string;
  eyebrow?: string;
  title?: string;
  titleId?: string;
  autoPlayInterval?: number;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Animated step-by-step feature showcase pairing interactive milestones with
 * smoothly crossfading visuals.
 */
export function FeatureSteps({
  features,
  className,
  eyebrow,
  title,
  titleId,
  autoPlayInterval = 4500,
}: FeatureStepsProps) {
  const prefersReducedMotion = useReducedMotion();
  const [currentFeature, setCurrentFeature] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = Math.min(currentFeature, Math.max(0, features.length - 1));
  const activeFeature = features[safeIndex];

  // Preload step visuals so transitions never flash on first switch
  useEffect(() => {
    features.forEach((feat) => {
      if (!feat.image) return;
      const img = new Image();
      img.src = feat.image;
    });
  }, [features]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || features.length <= 1 || autoPlayInterval <= 0) {
      return;
    }

    const id = window.setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, autoPlayInterval);

    return () => window.clearInterval(id);
  }, [autoPlayInterval, features.length, isPaused, prefersReducedMotion, resetKey]);

  const handleSelect = (idx: number) => {
    setCurrentFeature(idx);
    setResetKey((k) => k + 1);
  };

  if (!activeFeature) return null;

  return (
    <div
      className={cn("w-full", className)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {(eyebrow || title) && (
        <div className="mx-auto mb-10 max-w-3xl text-center lg:mb-12">
          {eyebrow && (
            <span className="inline-block text-sm font-semibold uppercase tracking-[0.2em] text-[#00843D]">
              {eyebrow}
            </span>
          )}
          {title && (
            <h2 id={titleId} className="heading-section mt-2 text-[#075B32]">
              {title}
            </h2>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Steps Column */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {features.map((feature, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={feature.step || feature.title}
                type="button"
                onClick={() => handleSelect(index)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "group relative w-full overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00843D] sm:p-7",
                  isActive
                    ? "bg-[#FFFFFF] shadow-lg"
                    : "bg-[#FFFFFF]/55 opacity-75 hover:bg-[#FFFFFF]/90 hover:opacity-100",
                )}
              >
                <div className="flex items-start gap-4 sm:gap-5">
                  <motion.div
                    animate={{
                      scale: isActive ? 1.06 : 1,
                    }}
                    transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-semibold transition-colors duration-300",
                      isActive
                        ? "bg-[#00843D] text-[#FFD34E] shadow-sm"
                        : "bg-[#FFF8E5] text-[#075B32]",
                    )}
                  >
                    {feature.icon ?? String(index + 1).padStart(2, "0")}
                  </motion.div>

                  <div className="min-w-0 flex-1">
                    {feature.step && (
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#00843D]">
                          {feature.step}
                        </span>
                      </div>
                    )}
                    <h3 className="font-serif-display mt-1 text-2xl font-semibold text-[#075B32] sm:text-3xl">
                      {feature.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-2 text-base leading-relaxed transition-colors duration-300 sm:text-lg",
                        isActive ? "text-[#1E3A2A]" : "text-[#1E3A2A]/80",
                      )}
                    >
                      {feature.content}
                    </p>
                  </div>
                </div>

                {/* Progress Indicator */}
                {isActive && !prefersReducedMotion && !isPaused && autoPlayInterval > 0 && (
                  <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-[#FFF8E5]">
                    <motion.div
                      key={`progress-${safeIndex}-${resetKey}`}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration: autoPlayInterval / 1000,
                        ease: "linear",
                      }}
                      className="h-full rounded-full bg-[#00843D]"
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Animated Visual Stage */}
        <div className="w-full lg:col-span-6">
          <div className="relative aspect-[4/3] min-h-[260px] w-full overflow-hidden rounded-3xl bg-[#075B32]/10 shadow-xl sm:min-h-[380px] lg:aspect-[5/4] lg:min-h-[460px]">
            <AnimatePresence initial={false} mode="sync">
              <motion.div
                key={`visual-${safeIndex}-${activeFeature.image}`}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 1.05, y: 12 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, scale: 0.98, y: -12 }
                }
                transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: SMOOTH_EASE }}
                className="absolute inset-0 h-full w-full will-change-transform"
              >
                <img
                  src={activeFeature.image}
                  alt={activeFeature.alt || activeFeature.title}
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04391F]/75 via-[#04391F]/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="pointer-events-none absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7">
                  {activeFeature.step && (
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#FFD34E]">
                      {activeFeature.step}
                    </span>
                  )}
                  <p className="font-serif-display mt-1 text-2xl font-semibold text-[#FFFFFF] drop-shadow-sm sm:text-3xl">
                    {activeFeature.title}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeatureSteps;
