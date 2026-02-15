"use client";

import { useCallback } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { TemperatureUnit } from "@/lib/types";

interface UseTemperatureUnitReturn {
  unit: TemperatureUnit;
  toggleUnit: () => void;
  formatTemperature: (celsius: number) => string;
}

function celsiusToFahrenheit(celsius: number): number {
  return celsius * 9 / 5 + 32;
}

export function useTemperatureUnit(): UseTemperatureUnitReturn {
  const [unit, setUnit] = useLocalStorage<TemperatureUnit>(
    "temperature-unit",
    "celsius"
  );

  const toggleUnit = useCallback(() => {
    setUnit(unit === "celsius" ? "fahrenheit" : "celsius");
  }, [unit, setUnit]);

  const formatTemperature = useCallback(
    (celsius: number): string => {
      if (unit === "fahrenheit") {
        return `${Math.round(celsiusToFahrenheit(celsius))}°F`;
      }
      return `${Math.round(celsius)}°C`;
    },
    [unit]
  );

  return { unit, toggleUnit, formatTemperature };
}
