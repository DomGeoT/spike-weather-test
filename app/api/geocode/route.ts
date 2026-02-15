import { NextRequest, NextResponse } from "next/server";
import { getCached, setCache, getCacheKey } from "@/lib/api-cache";
import type { GeoLocation } from "@/lib/types";

const CACHE_TTL_MS = 60_000;

interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

interface OpenMeteoGeocodingResponse {
  results?: OpenMeteoGeocodingResult[];
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get("q");

  if (!query || query.trim().length === 0) {
    return NextResponse.json(
      { error: "Missing required parameter: q" },
      { status: 400 }
    );
  }

  const cacheKey = getCacheKey("geocode", query.trim().toLowerCase());
  const cached = getCached<GeoLocation[]>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=en`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch geocoding data from upstream" },
        { status: 502 }
      );
    }

    const data: OpenMeteoGeocodingResponse = await response.json();
    const results: GeoLocation[] = (data.results ?? []).map((r) => ({
      latitude: r.latitude,
      longitude: r.longitude,
      name: r.name,
      country: r.country,
    }));

    setCache(cacheKey, results, CACHE_TTL_MS);
    return NextResponse.json(results);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch geocoding data from upstream" },
      { status: 502 }
    );
  }
}
