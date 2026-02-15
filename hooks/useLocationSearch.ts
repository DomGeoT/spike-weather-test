"use client";

import { useState, useCallback, useRef } from "react";
import type { GeoLocation } from "@/lib/types";

interface UseLocationSearchReturn {
  results: GeoLocation[];
  loading: boolean;
  error: string | null;
  search: (query: string) => void;
}

export function useLocationSearch(): UseLocationSearchReturn {
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((query: string) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (!query.trim()) {
      setResults([]);
      setError(null);
      return;
    }

    debounceTimer.current = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/geocode?q=${encodeURIComponent(query.trim())}`
        );
        if (!response.ok) {
          setError("Failed to search for locations");
          setLoading(false);
          return;
        }

        const data: GeoLocation[] = await response.json();
        setResults(data);
      } catch {
        setError("Failed to search for locations");
      } finally {
        setLoading(false);
      }
    }, 300);
  }, []);

  return { results, loading, error, search };
}
