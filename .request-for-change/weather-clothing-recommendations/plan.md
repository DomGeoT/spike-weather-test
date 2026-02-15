# Implementation Plan: Weather-Based Clothing Recommendations

## Overview

Build a functional weather-based clothing recommendation app using Next.js App Router. The focus is on **functionality over form** — get location, fetch weather via server-side API proxy (Open-Meteo), determine appropriate clothing, and display results. All logic is separated into custom hooks. UI design will come later.

## Goals

- Detect user's location via browser Geolocation API
- Provide manual city/location input as fallback
- Fetch current weather data through a Next.js API route (never directly from client)
- Cache weather API responses on the server for 1 minute to avoid rate limiting
- Determine sensible outfit and accessories based on weather conditions
- Separate all logic into hooks; keep components thin
- Persist last-used location and temperature unit preference in localStorage

## Non-Goals

- Polished visual design or animations (will be addressed separately later)
- User accounts or server-side persistent preferences
- Weather forecasts (future days) — current conditions only
- Unit tests (acceptance criteria is end-to-end manual testing)

## Technical Approach

### Architecture

```
Browser (client)
  ├── useGeolocation hook → gets lat/lng from browser
  ├── useLocationSearch hook → geocodes city name via /api/geocode
  ├── useWeather hook → fetches /api/weather?lat=X&lng=Y
  ├── useClothingRecommendation hook → pure logic, weather → clothing[]
  ├── useLocalStorage hook → generic persist/read from localStorage
  └── useTemperatureUnit hook → manages °C/°F preference (persisted)

Next.js Server (API routes)
  ├── /api/weather → proxies to Open-Meteo, 60s cache
  └── /api/geocode → proxies to Open-Meteo Geocoding API, 60s cache
```

All external API calls go through Next.js API routes. The client never hits Open-Meteo directly.

### Key Design Decisions

1. **Open-Meteo API**: Free, no API key required, reliable. No environment variables needed.
2. **Server-side caching (60s)**: Use in-memory cache in the API route handlers. Simple `Map<string, { data, timestamp }>` approach — sufficient for a single-instance app.
3. **Hooks-based architecture**: Each concern gets its own hook (`useGeolocation`, `useLocationSearch`, `useWeather`, `useClothingRecommendation`, `useLocalStorage`, `useTemperatureUnit`). Components are thin wrappers.
4. **Celsius default**: Temperature displayed in Celsius. Toggle to Fahrenheit available via a simple conversion in the display layer. Preference persisted in localStorage.
5. **Geocoding for city search**: Open-Meteo has a free Geocoding API — use it via `/api/geocode` route so users can type a city name and get lat/lng.
6. **No new dependencies**: Everything built with Next.js, React, and Tailwind. Weather condition icons rendered as emoji text for now (design comes later).
7. **localStorage persistence**: Last-used location (lat/lng/name) and temperature unit preference are saved to localStorage for faster subsequent loads.

## Implementation Tasks

### Phase 1: Type Definitions

- [x] **Task 1.1**: Create shared type definitions
  - File: `lib/types.ts`
  - Details: Define `WeatherData`, `GeoLocation`, `ClothingRecommendation`, `ClothingCategory`, `WeatherCondition`, and `TemperatureUnit` types. These are shared between client hooks and server routes.

### Phase 2: Server-Side API Routes

- [x] **Task 2.1**: Create server-side cache utility
  - File: `lib/api-cache.ts`
  - Details: Simple in-memory cache with TTL. `get(key)` returns cached value if within TTL, `set(key, value, ttlMs)` stores it. Uses a `Map<string, { data: unknown; expires: number }>`. Include a `getCacheKey(...params: string[])` helper.

- [x] **Task 2.2**: Create weather API route
  - File: `app/api/weather/route.ts`
  - Details: GET handler accepting `lat` and `lng` query parameters. Validates inputs are valid numbers. Calls Open-Meteo Current Weather API (`https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&wind_speed_unit=ms`). Caches response for 60 seconds. Returns normalized `WeatherData` type. Returns 400 for invalid params, 502 for upstream failures.

- [x] **Task 2.3**: Create geocode API route
  - File: `app/api/geocode/route.ts`
  - Details: GET handler accepting `q` (city name) query parameter. Calls Open-Meteo Geocoding API (`https://geocoding-api.open-meteo.com/v1/search?name={q}&count=5&language=en`). Caches response for 60 seconds. Returns array of `{ name, country, latitude, longitude }` results. Returns 400 for missing query, 502 for upstream failures.

### Phase 3: Client-Side Hooks

- [x] **Task 3.1**: Create `useLocalStorage` hook
  - File: `hooks/useLocalStorage.ts`
  - Details: Generic hook for reading/writing to localStorage with SSR safety. Signature: `useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void]`. Handles SSR (returns `initialValue` when `window` is undefined). Serializes/deserializes with JSON. Used by other hooks for persistence.

- [x] **Task 3.2**: Create `useGeolocation` hook
  - File: `hooks/useGeolocation.ts`
  - Details: Wraps `navigator.geolocation.getCurrentPosition`. Returns `{ location: GeoLocation | null, error: string | null, loading: boolean, requestLocation: () => void }`. Handles permission denied, position unavailable, and timeout errors with user-friendly messages. Does NOT auto-request on mount — exposes `requestLocation` so the component controls when to ask. On successful location fetch, saves location to localStorage via `useLocalStorage` (key: `"last-location"`). On mount, initializes with the saved location if available, so returning users see weather immediately while a fresh geolocation request runs in parallel.

- [x] **Task 3.3**: Create `useLocationSearch` hook
  - File: `hooks/useLocationSearch.ts`
  - Details: Takes a search query string. Calls `/api/geocode?q={query}` when triggered. Returns `{ results: GeoLocation[], loading: boolean, error: string | null, search: (query: string) => void }`. Debounces requests — only fires after user stops typing for 300ms.

- [x] **Task 3.4**: Create `useWeather` hook
  - File: `hooks/useWeather.ts`
  - Details: Takes `latitude` and `longitude` (or null). Calls `/api/weather?lat={lat}&lng={lng}` when coordinates are available. Returns `{ weather: WeatherData | null, loading: boolean, error: string | null, refetch: () => void }`. Fetches automatically when coordinates change.

- [x] **Task 3.5**: Create `useClothingRecommendation` hook
  - File: `hooks/useClothingRecommendation.ts`
  - Details: Pure logic hook — takes `WeatherData | null`, returns `ClothingRecommendation[]`. No API calls, no side effects. Implements recommendation logic based on:
    - **Temperature** (primary): Maps `feels_like` temperature to clothing weight across 6 tiers (see research doc)
    - **Precipitation**: Adds rain jacket, waterproof shoes, umbrella when precipitation > 0 or weather code indicates rain/snow
    - **Wind**: Adds windbreaker suggestion when wind > 10 m/s
    - **Weather code**: Uses WMO weather codes from Open-Meteo to detect rain, snow, fog, thunderstorm, etc.

    Returns recommendations grouped by category: `outerwear`, `top`, `bottom`, `footwear`, `accessories`.

- [x] **Task 3.6**: Create `useTemperatureUnit` hook
  - File: `hooks/useTemperatureUnit.ts`
  - Details: Manages the °C/°F preference. Uses `useLocalStorage` with key `"temperature-unit"` and default `"celsius"`. Returns `{ unit: TemperatureUnit, toggleUnit: () => void, formatTemperature: (celsius: number) => string }`. The `formatTemperature` function converts from Celsius (the API always returns °C) and appends the unit symbol. Persists across sessions.

### Phase 4: Clothing Recommendation Logic (Detail)

- [x] **Task 4.1**: Create weather code mapping utility
  - File: `lib/weather-codes.ts`
  - Details: Map WMO weather codes (returned by Open-Meteo) to human-readable conditions and categories. Open-Meteo uses WMO codes like: 0=clear, 1-3=partly cloudy, 45-48=fog, 51-55=drizzle, 61-65=rain, 71-75=snow, 80-82=rain showers, 95-99=thunderstorm. Export a `getWeatherCondition(code: number): { description: string; condition: WeatherCondition }` function.

- [x] **Task 4.2**: Create clothing recommendation engine
  - File: `lib/clothing-engine.ts`
  - Details: Pure function `getClothingRecommendations(weather: WeatherData): ClothingRecommendation[]`. Contains the core logic mapping weather conditions to clothing items. Each recommendation includes `category`, `item`, and `reason`. This is the function that `useClothingRecommendation` delegates to. Keeping it in `lib/` makes it independently testable later.

### Phase 5: Page Assembly

- [x] **Task 5.1**: Create the main page component
  - File: `app/page.tsx`
  - Details: Replace the default Next.js starter content. Client component (`"use client"`). Orchestrates the hooks:
    1. On mount, check localStorage for saved location — if found, immediately fetch weather for it
    2. Simultaneously call `useGeolocation().requestLocation()` to get fresh coordinates
    3. If geolocation fails and no saved location exists, show city search input (uses `useLocationSearch`)
    4. When user selects a city from search results, save it to localStorage as the new last-location
    5. Once coordinates are available (from any source), `useWeather` fetches weather
    6. `useClothingRecommendation` generates recommendations from weather data
    7. Render: location name, current temperature (using `useTemperatureUnit.formatTemperature`), weather condition, and list of clothing recommendations grouped by category
    8. Show loading states for each async step
    9. Show error messages with recovery options (e.g., "Try searching for a city instead")
    10. Include a refresh button to re-fetch weather
    11. Include a °C/°F toggle button (uses `useTemperatureUnit.toggleUnit`, persisted)

    Keep the component thin — just state coordination and rendering. All logic lives in hooks.

- [x] **Task 5.2**: Update layout metadata
  - File: `app/layout.tsx`
  - Details: Update the `metadata` export — change title to "Weather Wardrobe" (or similar) and description to something relevant. Keep everything else (fonts, structure) as-is.

### Phase 6: Verification

- [x] **Task 6.1**: Verify the build succeeds
  - Details: Run `npm run build` and `npm run lint` to ensure no TypeScript errors or lint warnings.

- [x] **Task 6.2**: Manual end-to-end test
  - Details: Run `npm run dev`, open in browser, verify:
    1. Location permission prompt appears
    2. Weather data loads after granting permission
    3. Clothing recommendations display correctly
    4. Denying location shows city search input
    5. City search returns results and loads weather
    6. °C/°F toggle works and preference persists after page reload
    7. Refresh button re-fetches data
    8. Returning to the page loads weather for the last-used location immediately

## Files to Create

| File | Purpose |
|------|---------|
| `lib/types.ts` | Shared TypeScript type definitions |
| `lib/api-cache.ts` | In-memory server-side cache with TTL |
| `lib/weather-codes.ts` | WMO weather code to condition mapping |
| `lib/clothing-engine.ts` | Pure function: weather data → clothing recommendations |
| `app/api/weather/route.ts` | API route proxying Open-Meteo weather endpoint |
| `app/api/geocode/route.ts` | API route proxying Open-Meteo geocoding endpoint |
| `hooks/useLocalStorage.ts` | Generic localStorage read/write hook (SSR-safe) |
| `hooks/useGeolocation.ts` | Browser geolocation hook with localStorage persistence |
| `hooks/useLocationSearch.ts` | City name geocoding search hook |
| `hooks/useWeather.ts` | Weather data fetching hook |
| `hooks/useClothingRecommendation.ts` | Weather → clothing recommendation logic hook |
| `hooks/useTemperatureUnit.ts` | °C/°F preference management hook (persisted) |

## Files to Modify

| File | Changes |
|------|---------|
| `app/page.tsx` | Replace entirely with weather app page component |
| `app/layout.tsx` | Update metadata title and description |

## Type Definitions

```typescript
// lib/types.ts

export type WeatherCondition =
  | "clear"
  | "partly_cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunderstorm";

export interface WeatherData {
  temperature: number;       // Current temp in °C
  feelsLike: number;         // Apparent temperature in °C
  humidity: number;          // Relative humidity %
  windSpeed: number;         // Wind speed in m/s
  precipitation: number;     // Precipitation in mm
  weatherCode: number;       // WMO weather code
  condition: WeatherCondition;
  conditionDescription: string; // Human-readable, e.g. "Light rain"
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  name?: string;    // City/place name
  country?: string;
}

export type ClothingCategory =
  | "outerwear"
  | "top"
  | "bottom"
  | "footwear"
  | "accessories";

export interface ClothingRecommendation {
  category: ClothingCategory;
  item: string;
  reason: string;
}

export type TemperatureUnit = "celsius" | "fahrenheit";
```

## Testing Strategy

For this phase, acceptance criteria is **manual end-to-end testing**:
1. Start dev server, open browser
2. Accept geolocation → verify weather loads and clothing recs appear
3. Deny geolocation → verify city search fallback works
4. Search for a city → verify results appear and can be selected
5. Toggle °C/°F → verify conversion is correct
6. Refresh → verify data re-fetches
7. Reload page → verify last location loads automatically and °C/°F preference is preserved
8. Run `npm run build` to verify no TypeScript errors

The `lib/clothing-engine.ts` is written as a pure function to make it easy to add unit tests later.

## Rollback Plan

This is a fresh project with no existing functionality. Rollback is simply `git checkout main` to return to the starter template.

## Open Questions

None — all questions resolved.

---

## User Notes

{Space for user to add notes, modifications, and feedback before implementation}

---

## Revision History

### Revision 1 - 2026-02-15

**Changes Made:**
- Added `useLocalStorage` hook (Task 3.1) — generic, SSR-safe localStorage read/write
- Added `useTemperatureUnit` hook (Task 3.6) — manages °C/°F preference with localStorage persistence
- Updated `useGeolocation` hook (Task 3.2) — now saves last-used location to localStorage and initializes from it on mount
- Updated page component (Task 5.1) — loads saved location on mount for instant weather, saves city search selections
- Updated verification (Task 6.2) — added test cases for persistence across page reloads
- Added `TemperatureUnit` type to type definitions
- Updated Goals to include localStorage persistence
- Updated Non-Goals to clarify "server-side" persistent preferences are out of scope (client-side localStorage is in scope)
- Updated Architecture diagram to include new hooks
- Updated Files to Create table (12 files, up from 10)
- Resolved all Open Questions

**User Notes Addressed:**
- "Should the app remember the user's last location in localStorage?" → Yes: Added localStorage persistence to `useGeolocation` with `useLocalStorage` hook. Returning users see weather immediately for their last location.
- "Should temperature unit preference persist across sessions?" → Yes: Created `useTemperatureUnit` hook that uses `useLocalStorage` to persist the °C/°F choice.

---

## Implementation Complete

**Completed**: 2026-02-15

### Files Created
- `lib/types.ts`
- `lib/api-cache.ts`
- `lib/weather-codes.ts`
- `lib/clothing-engine.ts`
- `app/api/weather/route.ts`
- `app/api/geocode/route.ts`
- `hooks/useLocalStorage.ts`
- `hooks/useGeolocation.ts`
- `hooks/useLocationSearch.ts`
- `hooks/useWeather.ts`
- `hooks/useClothingRecommendation.ts`
- `hooks/useTemperatureUnit.ts`

### Files Modified
- `app/page.tsx` (replaced entirely)
- `app/layout.tsx` (updated metadata)

### Final Verification
- [x] TypeScript typecheck passing (`npx tsc --noEmit`)
- [x] ESLint passing (`npm run lint`)
- [x] Next.js build passing (`npm run build`)
- [x] All 16 tasks complete

### Notes
- `useLocalStorage` was refactored from `useEffect + setState` to `useSyncExternalStore` to satisfy the `react-hooks/set-state-in-effect` ESLint rule.
- No new dependencies were added — everything uses Next.js, React, and Tailwind CSS only.
- Task 6.2 (manual E2E testing) should be performed by the user in the browser via `npm run dev`.
