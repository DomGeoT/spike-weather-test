"use client";

import { motion } from "motion/react";
import type { ClothingRecommendation } from "@/lib/types";
import type { WeatherTheme } from "@/lib/weather-theme";

interface RecommendationItemProps {
  recommendation: ClothingRecommendation;
  index: number;
  theme: WeatherTheme;
}

export function RecommendationItem({
  recommendation,
  index,
  theme,
}: RecommendationItemProps) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.05,
        type: "spring",
        stiffness: 250,
        damping: 25,
      }}
      className="glass-card px-4 py-3"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.cardBorder,
      }}
    >
      <p
        className="text-sm font-medium"
        style={{ color: theme.textPrimary }}
      >
        {recommendation.item}
      </p>
      <p
        className="mt-0.5 text-xs"
        style={{ color: theme.textMuted }}
      >
        {recommendation.reason}
      </p>
    </motion.li>
  );
}
