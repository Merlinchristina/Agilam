"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface RoadmapItem {
  quarter: string;
  title: string;
  description: string;
  status?: "done" | "in-progress" | "upcoming";
  icon?: ReactNode;
}

export interface RoadmapCardProps {
  title?: string;
  description?: string;
  items: RoadmapItem[];
  className?: string;
}

export function RoadmapCard({
  title,
  description,
  items,
  className,
}: RoadmapCardProps) {
  return (
    <Card
      className={cn(
        "w-full border-0 bg-transparent shadow-none",
        className,
      )}
    >
      {(title || description) && (
        <CardHeader className="px-0 pb-4 pt-0 text-center">
          {title && (
            <CardTitle className="font-serif-display text-3xl text-[#075B32] sm:text-4xl">
              {title}
            </CardTitle>
          )}
          {description && (
            <CardDescription className="mx-auto max-w-3xl text-lg text-[#1E3A2A]/85">
              {description}
            </CardDescription>
          )}
        </CardHeader>
      )}
      <CardContent className="px-0 pb-2 pt-2">
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-10 right-10 top-4 hidden h-px bg-[#00843D]/25 lg:block" />

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {items.map((item, index) => {
              const isActive =
                item.status === "done" || item.status === "in-progress";
              return (
                <motion.div
                  key={item.title}
                  className="relative flex flex-col items-center pt-0 text-center lg:pt-12"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.12 }}
                >
                  {/* Timeline Dot */}
                  <motion.div
                    whileHover={{ scale: 1.25 }}
                    className={cn(
                      "hidden h-5 w-5 items-center justify-center rounded-full lg:absolute lg:left-1/2 lg:top-1.5 lg:flex lg:-translate-x-1/2",
                      isActive ? "bg-[#00843D]" : "bg-[#FFD34E]/60",
                    )}
                  >
                    <div className="h-2 w-2 rounded-full bg-[#FFFFFF]" />
                  </motion.div>

                  {item.icon && (
                    <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFFFFF] text-[#00843D] shadow-sm">
                      {item.icon}
                    </div>
                  )}

                  {/* Label / Status Badge (borderless, larger) */}
                  <Badge
                    variant={isActive ? "default" : "secondary"}
                    className={cn(
                      "mb-2.5 border-0 px-3.5 py-1 text-sm font-semibold tracking-wide",
                      isActive
                        ? "bg-[#FFD34E]/45 text-[#075B32]"
                        : "bg-[#FFFFFF] text-[#075B32]/80",
                    )}
                  >
                    {item.quarter}
                  </Badge>

                  {/* Title + Description (Larger typography, borderless) */}
                  <h4 className="font-serif-display text-2xl font-semibold text-[#075B32] sm:text-3xl">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-base leading-relaxed text-[#1E3A2A]/90 sm:text-lg">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
