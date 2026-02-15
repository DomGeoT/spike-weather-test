"use client";

import { motion } from "motion/react";
import type { ClothingCategory, ClothingRecommendation } from "@/lib/types";
import type { WeatherTheme } from "@/lib/weather-theme";
import { RecommendationItem } from "./RecommendationItem";

const CATEGORY_LABELS: Record<ClothingCategory, string> = {
  outerwear: "Outerwear",
  top: "Top",
  bottom: "Bottom",
  footwear: "Footwear",
  accessories: "Accessories",
};

interface RecommendationListProps {
  grouped: Partial<Record<ClothingCategory, ClothingRecommendation[]>>;
  theme: WeatherTheme;
}

export function RecommendationList({ grouped, theme }: RecommendationListProps) {
  const categories = Object.keys(grouped) as ClothingCategory[];
  if (categories.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 25 }}
    >
      <h2
        className="mb-5 text-xl font-light tracking-wide"
        style={{
          color: theme.textPrimary,
          fontFamily: "var(--font-serif), serif",
        }}
      >
        What to wear
      </h2>
      <div className="space-y-5">
        {categories.map((category, catIndex) => (
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.3 + catIndex * 0.08,
              type: "spring",
              stiffness: 200,
              damping: 25,
            }}
          >
            <h3
              className="mb-2 text-xs font-medium tracking-widest uppercase"
              style={{ color: theme.textMuted }}
            >
              {CATEGORY_LABELS[category]}
            </h3>
            <ul className="space-y-2">
              {grouped[category]!.map((rec, i) => (
                <RecommendationItem
                  key={`${category}-${i}`}
                  recommendation={rec}
                  index={catIndex * 3 + i}
                  theme={theme}
                />
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
