"use client";

import { useMemo } from "react";
import type { WeatherCondition } from "@/lib/types";
import { getWeatherTheme, type WeatherTheme } from "@/lib/weather-theme";

export function useWeatherTheme(condition: WeatherCondition | null): WeatherTheme {
  return useMemo(() => {
    return getWeatherTheme(condition ?? "partly_cloudy");
  }, [condition]);
}
