"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ParallaxFeatureItem {
  id: string;
  anchorId?: string;
  title: string;
  subtitle?: string;
  description: string;
  imageUrl: string;
  imageAlt?: string;
  reverse?: boolean;
  meta?: ReactNode;
  action?: ReactNode;
}

export interface ParallaxScrollFeatureSectionProps {
  items: ParallaxFeatureItem[];
  className?: string;
}

function ParallaxFeatureRow({
  section,
  isFirst,
}: {
  section: ParallaxFeatureItem;
  isFirst: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start 92%", "start 32%"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.6], [0.25, 1]);
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.65],
    section.reverse
      ? ["inset(0 0 0 100%)", "inset(0 0 0 0%)"]
      : ["inset(0 100% 0 0)", "inset(0 0% 0 0)"],
  );
  const translateY = useTransform(scrollYProgress, [0, 1], [-28, 0]);

  return (
    <article
      id={section.anchorId}
      ref={rowRef}
      className={cn(
        "scroll-mt-24 flex min-h-0 w-full flex-col items-center justify-between gap-8 py-8 sm:min-h-[65vh] sm:py-12 lg:min-h-[76vh] lg:gap-14",
        section.reverse ? "lg:flex-row-reverse" : "lg:flex-row",
      )}
    >
      {/* Parallax Text Content */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: translateY }}
        className="w-full space-y-5 lg:w-1/2"
      >
        <div>
          <h2 className="heading-section text-[#075B32]">{section.title}</h2>
          {section.subtitle && (
            <p className="font-tamil mt-1.5 text-xl font-medium text-[#00843D] sm:text-2xl">
              {section.subtitle}
            </p>
          )}
        </div>

        <p className="text-fluid-body leading-relaxed text-[#1E3A2A]/90">
          {section.description}
        </p>

        {section.meta}

        {section.action}
      </motion.div>

      {/* Scroll-Triggered Clip-Path Reveal Image */}
      <motion.div
        style={prefersReducedMotion ? undefined : { opacity, clipPath }}
        className="relative w-full lg:w-1/2"
      >
        <div className="overflow-hidden rounded-3xl bg-[#FFFFFF] shadow-xl">
          <img
            src={section.imageUrl}
            alt={section.imageAlt || section.title}
            loading={isFirst ? "eager" : "lazy"}
            decoding="async"
            className="aspect-[4/3] w-full object-cover object-center sm:aspect-[16/11]"
          />
        </div>
      </motion.div>
    </article>
  );
}

/**
 * Scroll-driven parallax feature showcase with alternating directional
 * clip-path image reveals and gentle vertical text parallax.
 */
export function ParallaxScrollFeatureSection({
  items,
  className,
}: ParallaxScrollFeatureSectionProps) {
  return (
    <div className={cn("flex w-full flex-col divide-y divide-[#00843D]/10 overflow-x-clip", className)}>
      {items.map((section, idx) => (
        <ParallaxFeatureRow key={section.id} section={section} isFirst={idx === 0} />
      ))}
    </div>
  );
}

export default ParallaxScrollFeatureSection;
