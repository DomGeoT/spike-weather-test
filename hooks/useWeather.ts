"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { WeatherData } from "@/lib/types";

interface UseWeatherReturn {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useWeather(
  latitude: number | null,
  longitude: number | null
): UseWeatherReturn {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const fetchWeather = useCallback(
    async (lat: number, lng: number) => {
      const id = ++fetchIdRef.current;
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/weather?lat=${lat}&lng=${lng}`);
        if (id !== fetchIdRef.current) return;

        if (!response.ok) {
          setError("Failed to fetch weather data");
          setLoading(false);
          return;
        }

        const data: WeatherData = await response.json();
        if (id !== fetchIdRef.current) return;

        setWeather(data);
      } catch {
        if (id !== fetchIdRef.current) return;
        setError("Failed to fetch weather data");
      } finally {
        if (id === fetchIdRef.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      fetchWeather(latitude, longitude);
    }
  }, [latitude, longitude, fetchWeather]);

  const refetch = useCallback(() => {
    if (latitude !== null && longitude !== null) {
      fetchWeather(latitude, longitude);
    }
  }, [latitude, longitude, fetchWeather]);

  return { weather, loading, error, refetch };
}
