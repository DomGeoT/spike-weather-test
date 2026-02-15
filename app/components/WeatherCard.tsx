"use client";

import { motion, AnimatePresence } from "motion/react";
import type { WeatherData } from "@/lib/types";
import type { WeatherTheme } from "@/lib/weather-theme";

interface WeatherCardProps {
  weather: WeatherData;
  locationName: string | null;
  formatTemperature: (celsius: number) => string;
  theme: WeatherTheme;
}

export function WeatherCard({
  weather,
  locationName,
  formatTemperature,
  theme,
}: WeatherCardProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={locationName}
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -10 }}
        transition={{ type: "spring", stiffness: 250, damping: 25 }}
        className="glass-card mb-8 p-6 sm:p-8"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
        }}
      >
        <p
          className="text-sm font-medium tracking-wide uppercase opacity-70"
          style={{ color: theme.textSecondary }}
        >
          {locationName}
        </p>

        <motion.p
          key={`temp-${weather.temperature}`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="mt-2 text-6xl font-light tracking-tight sm:text-7xl"
          style={{
            color: theme.textPrimary,
            fontFamily: "var(--font-serif), serif",
            textShadow: `0 0 40px ${theme.glowColor}`,
          }}
        >
          {formatTemperature(weather.temperature)}
        </motion.p>

        <p
          className="mt-1 text-lg font-light"
          style={{
            color: theme.textSecondary,
            fontFamily: "var(--font-serif), serif",
          }}
        >
          {weather.conditionDescription}
        </p>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 20 }}
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm"
          style={{ color: theme.textMuted }}
        >
          <span>Feels like {formatTemperature(weather.feelsLike)}</span>
          <span>Humidity {weather.humidity}%</span>
          <span>Wind {weather.windSpeed.toFixed(1)} m/s</span>
          {weather.precipitation > 0 && (
            <span>Precipitation {weather.precipitation} mm</span>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
