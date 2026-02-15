"use client";

import { motion, AnimatePresence } from "motion/react";
import type { GeoLocation } from "@/lib/types";
import type { WeatherTheme } from "@/lib/weather-theme";

interface SearchPanelProps {
  query: string;
  onQueryChange: (value: string) => void;
  results: GeoLocation[];
  loading: boolean;
  error: string | null;
  onSelectLocation: (loc: GeoLocation) => void;
  theme: WeatherTheme;
}

export function SearchPanel({
  query,
  onQueryChange,
  results,
  loading,
  error,
  onSelectLocation,
  theme,
}: SearchPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="mb-6 overflow-hidden"
    >
      <div
        className="glass-card p-4"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
        }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search for a city..."
          className="w-full rounded-lg bg-white/10 px-4 py-3 text-sm outline-none placeholder:opacity-50 backdrop-blur-sm"
          style={{
            color: theme.textPrimary,
            border: `1px solid ${theme.cardBorder}`,
          }}
        />
        {loading && (
          <p
            className="mt-3 text-sm"
            style={{ color: theme.textMuted }}
          >
            Searching...
          </p>
        )}
        {error && (
          <p className="mt-3 text-sm text-rose-400">{error}</p>
        )}
        <AnimatePresence>
          {results.length > 0 && (
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-3 space-y-1"
            >
              {results.map((loc, i) => (
                <motion.li
                  key={`${loc.latitude}-${loc.longitude}-${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <button
                    onClick={() => onSelectLocation(loc)}
                    className="w-full rounded-lg px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/10"
                    style={{ color: theme.textPrimary }}
                  >
                    {loc.name}
                    {loc.country ? `, ${loc.country}` : ""}
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
