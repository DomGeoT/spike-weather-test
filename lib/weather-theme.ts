import type { WeatherCondition } from "./types";

export type ParticleType = "orb" | "drop" | "flake" | "ray" | "wisp";

export interface ParticleConfig {
  color: string;
  count: number;
  speed: number;
  size: number;
  type: ParticleType;
}

export interface WeatherTheme {
  id: WeatherCondition;
  label: string;
  gradient: {
    from: string;
    via: string;
    to: string;
  };
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  glowColor: string;
  particle: ParticleConfig;
}

const themes: Record<WeatherCondition, WeatherTheme> = {
  clear: {
    id: "clear",
    label: "Clear Sky",
    gradient: {
      from: "#f9d976",
      via: "#f39f86",
      to: "#87CEEB",
    },
    textPrimary: "#1a1a2e",
    textSecondary: "#2d2d44",
    textMuted: "#5a5a7a",
    cardBg: "rgba(255, 255, 255, 0.25)",
    cardBorder: "rgba(255, 255, 255, 0.35)",
    accent: "#f59e0b",
    glowColor: "rgba(245, 158, 11, 0.3)",
    particle: {
      color: "rgba(255, 223, 130, 0.4)",
      count: 20,
      speed: 0.3,
      size: 3,
      type: "ray",
    },
  },
  partly_cloudy: {
    id: "partly_cloudy",
    label: "Partly Cloudy",
    gradient: {
      from: "#a1c4fd",
      via: "#c2e9fb",
      to: "#d4b8e0",
    },
    textPrimary: "#1a1a2e",
    textSecondary: "#2d2d44",
    textMuted: "#5a5a7a",
    cardBg: "rgba(255, 255, 255, 0.2)",
    cardBorder: "rgba(255, 255, 255, 0.3)",
    accent: "#7c9ee5",
    glowColor: "rgba(124, 158, 229, 0.3)",
    particle: {
      color: "rgba(200, 210, 255, 0.3)",
      count: 15,
      speed: 0.4,
      size: 20,
      type: "orb",
    },
  },
  cloudy: {
    id: "cloudy",
    label: "Cloudy",
    gradient: {
      from: "#8e9eab",
      via: "#a8b5c4",
      to: "#c3cfe2",
    },
    textPrimary: "#1a1a2e",
    textSecondary: "#2d2d44",
    textMuted: "#4a4a6a",
    cardBg: "rgba(255, 255, 255, 0.15)",
    cardBorder: "rgba(255, 255, 255, 0.2)",
    accent: "#8e9eab",
    glowColor: "rgba(142, 158, 171, 0.3)",
    particle: {
      color: "rgba(200, 210, 220, 0.15)",
      count: 8,
      speed: 0.2,
      size: 60,
      type: "wisp",
    },
  },
  fog: {
    id: "fog",
    label: "Foggy",
    gradient: {
      from: "#d7d2cc",
      via: "#c9c5c0",
      to: "#e8e4df",
    },
    textPrimary: "#2a2a3a",
    textSecondary: "#3d3d50",
    textMuted: "#6a6a80",
    cardBg: "rgba(255, 255, 255, 0.18)",
    cardBorder: "rgba(255, 255, 255, 0.25)",
    accent: "#9a95a0",
    glowColor: "rgba(154, 149, 160, 0.3)",
    particle: {
      color: "rgba(220, 220, 230, 0.12)",
      count: 12,
      speed: 0.15,
      size: 80,
      type: "wisp",
    },
  },
  drizzle: {
    id: "drizzle",
    label: "Drizzle",
    gradient: {
      from: "#667eea",
      via: "#64b5f6",
      to: "#48c6a8",
    },
    textPrimary: "#ffffff",
    textSecondary: "rgba(255, 255, 255, 0.85)",
    textMuted: "rgba(255, 255, 255, 0.6)",
    cardBg: "rgba(255, 255, 255, 0.1)",
    cardBorder: "rgba(255, 255, 255, 0.15)",
    accent: "#64b5f6",
    glowColor: "rgba(100, 181, 246, 0.3)",
    particle: {
      color: "rgba(180, 210, 255, 0.4)",
      count: 40,
      speed: 2,
      size: 2,
      type: "drop",
    },
  },
  rain: {
    id: "rain",
    label: "Rainy",
    gradient: {
      from: "#2c3e6b",
      via: "#3a5998",
      to: "#4a69a8",
    },
    textPrimary: "#ffffff",
    textSecondary: "rgba(255, 255, 255, 0.85)",
    textMuted: "rgba(255, 255, 255, 0.6)",
    cardBg: "rgba(255, 255, 255, 0.08)",
    cardBorder: "rgba(255, 255, 255, 0.12)",
    accent: "#5b8def",
    glowColor: "rgba(91, 141, 239, 0.3)",
    particle: {
      color: "rgba(160, 190, 255, 0.5)",
      count: 80,
      speed: 5,
      size: 2,
      type: "drop",
    },
  },
  snow: {
    id: "snow",
    label: "Snowy",
    gradient: {
      from: "#e6e9f0",
      via: "#d4dbe8",
      to: "#c5d0e0",
    },
    textPrimary: "#1a1a2e",
    textSecondary: "#2d2d44",
    textMuted: "#5a5a7a",
    cardBg: "rgba(255, 255, 255, 0.3)",
    cardBorder: "rgba(255, 255, 255, 0.4)",
    accent: "#7eb3e0",
    glowColor: "rgba(126, 179, 224, 0.3)",
    particle: {
      color: "rgba(255, 255, 255, 0.7)",
      count: 50,
      speed: 1,
      size: 4,
      type: "flake",
    },
  },
  thunderstorm: {
    id: "thunderstorm",
    label: "Thunderstorm",
    gradient: {
      from: "#1a0a2e",
      via: "#2d1b4e",
      to: "#3a2060",
    },
    textPrimary: "#ffffff",
    textSecondary: "rgba(255, 255, 255, 0.85)",
    textMuted: "rgba(255, 255, 255, 0.6)",
    cardBg: "rgba(255, 255, 255, 0.06)",
    cardBorder: "rgba(255, 255, 255, 0.1)",
    accent: "#9d7bea",
    glowColor: "rgba(157, 123, 234, 0.4)",
    particle: {
      color: "rgba(180, 170, 255, 0.5)",
      count: 60,
      speed: 6,
      size: 2,
      type: "drop",
    },
  },
};

export function getWeatherTheme(condition: WeatherCondition): WeatherTheme {
  return themes[condition];
}
