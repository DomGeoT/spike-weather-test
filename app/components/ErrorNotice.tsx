"use client";

import { motion } from "motion/react";
import type { WeatherTheme } from "@/lib/weather-theme";

interface ErrorNoticeProps {
  type: "warning" | "error";
  message: string;
  hint?: string;
  theme: WeatherTheme;
}

export function ErrorNotice({ type, message, hint, theme }: ErrorNoticeProps) {
  const borderColor =
    type === "warning"
      ? "rgba(251, 191, 36, 0.4)"
      : "rgba(244, 63, 94, 0.4)";

  const iconColor =
    type === "warning"
      ? "rgba(251, 191, 36, 0.8)"
      : "rgba(244, 63, 94, 0.8)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="glass-card mb-6 p-4"
      style={{
        backgroundColor: theme.cardBg,
        border: `1px solid ${borderColor}`,
      }}
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 text-lg leading-none"
          style={{ color: iconColor }}
        >
          {type === "warning" ? "!" : "\u00D7"}
        </span>
        <div>
          <p
            className="text-sm"
            style={{ color: theme.textPrimary }}
          >
            {message}
          </p>
          {hint && (
            <p
              className="mt-1 text-xs"
              style={{ color: theme.textMuted }}
            >
              {hint}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
