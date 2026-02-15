"use client";

import { motion } from "motion/react";
import type { WeatherTheme } from "@/lib/weather-theme";

interface LoadingSkeletonProps {
  message: string;
  theme: WeatherTheme;
}

export function LoadingSkeleton({ message, theme }: LoadingSkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Weather card skeleton */}
      <div
        className="glass-card mb-8 p-6 sm:p-8"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
        }}
      >
        {/* Location name skeleton */}
        <div
          className="shimmer h-4 w-32 rounded-md"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
        />

        {/* Temperature skeleton */}
        <div
          className="shimmer mt-4 h-16 w-48 rounded-lg sm:h-20"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
        />

        {/* Condition skeleton */}
        <div
          className="shimmer mt-3 h-5 w-36 rounded-md"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
        />

        {/* Metrics row skeleton */}
        <div className="mt-6 flex gap-6">
          <div
            className="shimmer h-4 w-24 rounded-md"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
          />
          <div
            className="shimmer h-4 w-24 rounded-md"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
          />
          <div
            className="shimmer h-4 w-20 rounded-md"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
          />
        </div>
      </div>

      {/* Status message */}
      <div className="flex items-center justify-center gap-2">
        <motion.span
          className="inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: theme.accent }}
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <p
          className="text-sm font-light"
          style={{
            color: theme.textMuted,
            fontFamily: "var(--font-serif), serif",
          }}
        >
          {message}
        </p>
      </div>
    </motion.div>
  );
}
