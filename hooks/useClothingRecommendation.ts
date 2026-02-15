"use client";

import { useMemo } from "react";
import type { WeatherData, ClothingRecommendation } from "@/lib/types";
import { getClothingRecommendations } from "@/lib/clothing-engine";

export function useClothingRecommendation(
  weather: WeatherData | null
): ClothingRecommendation[] {
  return useMemo(() => {
    if (!weather) return [];
    return getClothingRecommendations(weather);
  }, [weather]);
}
