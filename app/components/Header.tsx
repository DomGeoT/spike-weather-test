"use client";

import { motion } from "motion/react";
import type { TemperatureUnit } from "@/lib/types";
import type { WeatherTheme } from "@/lib/weather-theme";

interface HeaderProps {
  unit: TemperatureUnit;
  onToggleUnit: () => void;
  onToggleSearch: () => void;
  onRefresh: () => void;
  showRefresh: boolean;
  theme: WeatherTheme;
}

const buttonTransition = { type: "spring" as const, stiffness: 400, damping: 25 };

export function Header({
  unit,
  onToggleUnit,
  onToggleSearch,
  onRefresh,
  showRefresh,
  theme,
}: HeaderProps) {
  return (
    <div
      className="glass-card mb-8 flex items-center justify-between px-6 py-4"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.cardBorder,
      }}
    >
      <h1
        className="text-2xl font-light tracking-wide"
        style={{
          color: theme.textPrimary,
          fontFamily: "var(--font-serif), serif",
        }}
      >
        Weather Wardrobe
      </h1>
      <div className="flex gap-2">
        <motion.button
          onClick={onToggleUnit}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={buttonTransition}
          className="rounded-full px-4 py-1.5 text-sm font-medium backdrop-blur-sm"
          style={{
            color: theme.textSecondary,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            border: `1px solid ${theme.cardBorder}`,
          }}
        >
          {unit === "celsius" ? "°F" : "°C"}
        </motion.button>
        <motion.button
          onClick={onToggleSearch}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={buttonTransition}
          className="rounded-full px-4 py-1.5 text-sm font-medium backdrop-blur-sm"
          style={{
            color: theme.textSecondary,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            border: `1px solid ${theme.cardBorder}`,
          }}
        >
          Search
        </motion.button>
        {showRefresh && (
          <motion.button
            onClick={onRefresh}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={buttonTransition}
            className="rounded-full px-4 py-1.5 text-sm font-medium backdrop-blur-sm"
            style={{
              color: theme.textSecondary,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              border: `1px solid ${theme.cardBorder}`,
            }}
          >
            Refresh
          </motion.button>
        )}
      </div>
    </div>
  );
}
