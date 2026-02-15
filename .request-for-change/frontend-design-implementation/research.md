# Research: Frontend Design Implementation

## Change Request Summary

Implement a bespoke, high-fidelity frontend for the Weather Wardrobe application. All business logic already exists — this change is focused entirely on making the UI beautiful through premium visual design and motion graphics. Reference sites for design inspiration: [hyperfoundation.org](https://hyperfoundation.org/), [motion.dev](https://motion.dev/), [base.org](https://www.base.org/).

---

## Codebase Analysis

### Project Overview

**Stack**: Next.js 16.1.6 | React 19.2.3 | TypeScript 5 | Tailwind CSS 4 | App Router

This is a weather app that provides real-time clothing recommendations based on the user's location and weather conditions. The app is fully functional with a hooks-based architecture and server-side API proxies for Open-Meteo weather and geocoding APIs.

### Complete File Tree

```
spike-weather-test/
├── app/
│   ├── api/
│   │   ├── geocode/
│   │   │   └── route.ts          # OpenMeteo geocoding proxy
│   │   └── weather/
│   │       └── route.ts          # OpenMeteo weather proxy
│   ├── globals.css               # Global styles + Tailwind + theme variables
│   ├── layout.tsx                # Root layout with Google Fonts
│   ├── page.tsx                  # Main app page (client component)
│   └── favicon.ico
├── hooks/
│   ├── useClothingRecommendation.ts  # Weather → clothing recs (pure logic)
│   ├── useGeolocation.ts             # Browser geolocation + persistence
│   ├── useLocalStorage.ts            # SSR-safe localStorage wrapper
│   ├── useLocationSearch.ts          # City search with debounce
│   ├── useTemperatureUnit.ts         # °C/°F toggle + persistence
│   └── useWeather.ts                 # Weather data fetching
├── lib/
│   ├── api-cache.ts              # Server-side TTL cache
│   ├── clothing-engine.ts        # Pure clothing recommendation logic
│   ├── types.ts                  # Shared TypeScript types
│   └── weather-codes.ts          # WMO weather code mapping
├── public/                       # Static assets
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
└── .gitignore
```

---

### app/ Directory

#### Files Analyzed

- `app/layout.tsx` — Root layout; loads Geist Sans + Geist Mono via `next/font/google`, sets metadata (title: "Weather Wardrobe"), wraps children in `<html>` + `<body>` with font variables and `antialiased` class.
- `app/page.tsx` — Main application page; `"use client"` component containing all UI rendering. Manages state for selected location, search query, search visibility, and geolocation request status. Renders header, search section, error/loading states, weather card, and clothing recommendations.
- `app/globals.css` — Imports Tailwind CSS 4, defines CSS custom properties for light/dark themes (`--background`, `--foreground`), uses `@theme inline` for Tailwind integration, supports `prefers-color-scheme: dark`.
- `app/api/weather/route.ts` — `GET /api/weather?lat={lat}&lng={lng}` — Validates params, checks server cache (60s TTL), calls Open-Meteo forecast API, maps response to `WeatherData`, caches and returns JSON. Error codes: 400 (invalid params), 502 (upstream failure).
- `app/api/geocode/route.ts` — `GET /api/geocode?q={query}` — Validates query, checks server cache (60s TTL), calls Open-Meteo geocoding API (max 5 results), maps to `GeoLocation[]`, caches and returns JSON. Error codes: 400 (empty query), 502 (upstream failure).

#### Current Page Structure (page.tsx)

```
<div className="min-h-screen bg-zinc-50 dark:bg-black">
  <main className="mx-auto max-w-2xl px-4 py-8">
    ├─ Header with title & controls
    │  ├─ "Weather Wardrobe" title
    │  ├─ Temperature unit toggle (°C/°F)
    │  ├─ "Search city" button
    │  └─ "Refresh" button
    │
    ├─ Location Search Section (conditional)
    │  ├─ Search input
    │  ├─ Loading indicator ("Searching..." text)
    │  ├─ Error message
    │  └─ Results list (clickable location items)
    │
    ├─ Error States (conditional)
    │  ├─ Geolocation denied warning (yellow)
    │  └─ Weather fetch error (red)
    │
    ├─ Loading State (conditional)
    │  └─ "Getting your location..." or "Loading weather..." text
    │
    └─ Weather Display (conditional)
       ├─ Weather Card
       │  ├─ Location name
       │  ├─ Large temperature display
       │  ├─ Condition description
       │  └─ Additional metrics (feels-like, humidity, wind, precipitation)
       │
       └─ Clothing Recommendations
          ├─ "What to wear" heading
          └─ For each category (outerwear, top, bottom, footwear, accessories):
             ├─ Category heading (capitalized)
             └─ List of recommendation items with item name + reason
```

#### Current Tailwind Classes in Use

- **Backgrounds**: `bg-zinc-50`, `dark:bg-black`, `bg-white`, `dark:bg-zinc-900`, `bg-red-50`, `dark:bg-red-900/20`, `bg-yellow-50`, `dark:bg-yellow-900/20`
- **Text**: `text-zinc-900`, `dark:text-zinc-50`, `text-zinc-500`, `dark:text-zinc-400`, `text-red-600`, `text-yellow-700`
- **Borders**: `border`, `border-zinc-300`, `dark:border-zinc-600`, `border-red-200`, `border-yellow-200`
- **Sizing**: `max-w-2xl`, `min-h-screen`, `w-full`
- **Spacing**: `px-4`, `py-8`, `p-4`, `p-6`, `gap-2`, `gap-3`, `space-y-1`
- **Layout**: `flex`, `items-center`, `justify-between`, `grid`, `grid-cols-2`
- **Typography**: `text-2xl`, `text-5xl`, `font-bold`, `font-medium`, `font-mono`
- **Interactive**: `hover:bg-zinc-100`, `dark:hover:bg-zinc-800`, `rounded-lg`, `shadow-sm`

---

### hooks/ Directory

#### Files Analyzed

- `hooks/useGeolocation.ts` — Browser geolocation with localStorage persistence. Does NOT auto-request on mount (requires explicit `requestLocation()` call). Saves to localStorage key `"last-location"`. Returns location, error, loading, and requestLocation function. Cache duration: 5 minutes.
- `hooks/useLocationSearch.ts` — City name geocoding with 300ms debounce. Calls `/api/geocode?q={query}`. Returns results array, loading, error, and search function. Clears results when query is empty.
- `hooks/useWeather.ts` — Fetches weather for coordinates. Calls `/api/weather?lat={lat}&lng={lng}`. Auto-fetches when coords change. Race condition safe via fetch ID tracking. Returns weather, loading, error, and refetch function.
- `hooks/useClothingRecommendation.ts` — Pure memoized wrapper around `getClothingRecommendations()`. Returns `ClothingRecommendation[]`. Returns empty array when weather is null.
- `hooks/useTemperatureUnit.ts` — Manages °C/°F preference via localStorage (key: `"temperature-unit"`). Returns unit, toggleUnit, and formatTemperature function. Default: Celsius. Conversion: °F = (°C × 9/5) + 32, rounded to integer.
- `hooks/useLocalStorage.ts` — SSR-safe localStorage wrapper using `useSyncExternalStore`. Generic type `T`. JSON serialization. Syncs across browser tabs via StorageEvent. Graceful fallback if localStorage unavailable.

#### Dependencies Between Hooks

```
useLocalStorage ← useGeolocation (persists last location)
useLocalStorage ← useTemperatureUnit (persists unit preference)
clothing-engine ← useClothingRecommendation (wraps pure function)
/api/geocode    ← useLocationSearch (fetches search results)
/api/weather    ← useWeather (fetches weather data)
```

---

### lib/ Directory

#### Files Analyzed

- `lib/types.ts` — Central type definitions (see Type Definitions section below)
- `lib/api-cache.ts` — Server-side in-memory `Map<string, CacheEntry>` with TTL. Functions: `getCacheKey(...params)`, `getCached<T>(key)`, `setCache<T>(key, data, ttlMs)`. Used by both API routes with 60-second TTL.
- `lib/clothing-engine.ts` — Pure function `getClothingRecommendations(weather: WeatherData): ClothingRecommendation[]`. Logic based on temperature thresholds, weather conditions, and wind speed. Categories: outerwear, top, bottom, footwear, accessories. No side effects; independently testable.
- `lib/weather-codes.ts` — Maps WMO weather codes to `{ description, condition }`. Covers: clear (0-1), partly cloudy (2), cloudy (3), fog (45-48), drizzle (51-57), rain (61-67, 80-82), snow (71-77, 85-86), thunderstorm (95-99). Default: `{ description: "Unknown", condition: "cloudy" }`.

---

## Type Definitions

```typescript
// Weather data from Open-Meteo
export type WeatherCondition =
  | "clear" | "partly_cloudy" | "cloudy" | "fog"
  | "drizzle" | "rain" | "snow" | "thunderstorm"

export interface WeatherData {
  temperature: number;          // °C
  feelsLike: number;           // Apparent temperature in °C
  humidity: number;            // Relative humidity %
  windSpeed: number;           // m/s
  precipitation: number;       // mm
  weatherCode: number;         // WMO code
  condition: WeatherCondition;
  conditionDescription: string; // e.g. "Light rain"
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  name?: string;               // City/place name
  country?: string;
}

export type ClothingCategory =
  | "outerwear" | "top" | "bottom" | "footwear" | "accessories"

export interface ClothingRecommendation {
  category: ClothingCategory;
  item: string;                // e.g. "Heavy winter coat"
  reason: string;              // e.g. "Feels-like temperature is below freezing"
}

export type TemperatureUnit = "celsius" | "fahrenheit"
```

---

## Package Dependencies

### Production
| Package | Version | Purpose |
|---------|---------|---------|
| next | 16.1.6 | Framework (App Router) |
| react | 19.2.3 | UI library |
| react-dom | 19.2.3 | DOM rendering |

### Development
| Package | Version | Purpose |
|---------|---------|---------|
| tailwindcss | ^4 | Utility-first CSS |
| @tailwindcss/postcss | ^4 | Tailwind PostCSS plugin |
| typescript | ^5 | Type checking |
| eslint | ^9 | Linting |
| eslint-config-next | 16.1.6 | Next.js ESLint rules |
| @types/node | ^20 | Node type defs |
| @types/react | ^19 | React type defs |
| @types/react-dom | ^19 | React DOM type defs |

**Notable absences**: No animation library, no icon library, no UI component library, no testing framework.

---

## Current Styling & Design Analysis

### Theme System
- **Approach**: CSS custom properties + Tailwind utility classes
- **Dark mode**: `prefers-color-scheme: dark` media query + Tailwind `dark:` variants
- **Fonts**: Geist Sans (body) + Geist Mono (monospace) via `next/font/google`
- **Color palette**: Zinc scale only (zinc-50 through zinc-900)
- **Accent colors**: Red (errors), Yellow (warnings) — no brand accent color

### Current Design Limitations
- **No animations or transitions** — all state changes are instant (show/hide)
- **No loading skeletons** — text-only loading indicators ("Loading weather...")
- **No weather icons** — conditions described with text only
- **No visual hierarchy beyond typography** — no gradients, shadows are minimal (`shadow-sm`)
- **No micro-interactions** — hover states limited to background color changes
- **No brand identity** — generic zinc palette with no distinctive visual character
- **Single-column layout** — `max-w-2xl` centered, no sidebar or multi-panel design
- **No data visualization** — metrics displayed as plain text values

---

## Reference Website Analysis

### motion.dev (Motion Library)

Motion (formerly Framer Motion) is a React animation library with capabilities directly relevant to this project:

**Core Animation Types**:
- **Spring animations** — physics-based motion with natural deceleration
- **Keyframe animations** — frame-by-frame sequential animations
- **Gesture animations** — pointer/interaction-driven effects (hover, tap, drag)
- **Scroll animations** — viewport-triggered motion sequences
- **Layout animations** — automatic transitions between DOM state changes

**React Integration**: Declarative animation definitions within component hierarchy via `motion` components. Works natively with Next.js.

**Weather Dashboard Applications**:
- Smooth data transitions when temperature/conditions update
- Scroll-triggered reveals for forecast sections
- Gesture interactions (swiping between locations, time ranges)
- Layout shifts when cards rearrange on resize
- Micro-interactions on weather condition icons
- Spring physics for metric update "bounce" effects

**Website Design Patterns**:
- Fixed navigation with z-index layering
- Opacity transitions on interactive elements (0.6 for secondary text)
- `will-change: transform` optimization hints on buttons
- Color system via CSS custom properties
- Extensive font variation loading (Inter, Inter Display, Azeret Mono, Fragment Mono)

### base.org

**Design Aesthetic**:
- Minimalist black text on white backgrounds (`text-black bg-white`)
- Blue accent color (#0052ff) for brand identity
- Custom font families with lightweight weights (font-[350])
- Responsive grid: `grid-cols-1` mobile → `lg:grid-cols-[13.438rem_1fr]` desktop
- Fluid spacing: `gap-x-[min(2.25vw, 32px)]`

**Animation & Motion Patterns**:
- **WebGL canvas** with interactive particle effects (velocity-based physics: `velocityDissipation: 0.9`)
- **3D GLTF models** embedded in cards with rotation and texture scaling
- **CSS transitions** via Tailwind utility classes (`transition-colors`)
- **Cascading hover states** — sibling opacity reduction on hover (`[&:has(a:hover)_a:not(:hover)]: opacity-50`)
- **Scroll-triggered animations** with space-themed background imagery

**Technology Stack**: Next.js, Tailwind CSS, Three.js/WebGL for 3D, custom particle physics engine

**Key Takeaways for Weather App**:
- Immersive hero sections with particle/WebGL backgrounds could represent weather conditions
- Card-based layout with 3D elements adds depth
- Cascading hover effects create polished interactive feel
- Fluid responsive spacing scales naturally across viewports

### hyperfoundation.org

Limited content retrieved — appears to be a minimal/loading-heavy site. The site likely uses heavy JS-based rendering which may include advanced animation patterns.

---

## Integration Points

### Where UI Changes Will Be Made

1. **`app/page.tsx`** — Primary target. This single file contains all UI rendering. Will need to be decomposed into smaller components for a high-fidelity design.

2. **`app/globals.css`** — Theme variables, custom animations/keyframes, base styles, font imports.

3. **`app/layout.tsx`** — May need updates for: new font imports, meta theme-color, viewport meta, global animation providers.

4. **New component files** — The monolithic `page.tsx` should be split into dedicated components (WeatherCard, SearchBar, RecommendationList, etc.) for maintainability and animation scoping.

5. **New animation utilities** — Motion/animation helpers, variants, and shared animation configs.

### What Should NOT Change

- `hooks/` — All hooks work correctly; their interfaces should remain stable
- `lib/` — All business logic is sound and should not be touched
- `app/api/` — Server routes are correct and independent of UI
- Data flow — The existing data flow pattern should be preserved

---

## Potential Challenges

### Technical
- **Bundle size** — Adding an animation library (Motion ~30KB gzipped) increases the client bundle. Need to evaluate impact on Core Web Vitals.
- **SSR compatibility** — Motion/animation libraries must be compatible with Next.js App Router and `"use client"` components. Motion is well-supported here.
- **Performance** — Complex animations (WebGL, particles) need to run smoothly on mobile devices. Should prioritize CSS animations and use JS-based animations sparingly.
- **Accessibility** — Motion should respect `prefers-reduced-motion` media query. All animated elements need proper ARIA attributes.
- **Dark mode** — Animations and visual effects need to work correctly in both light and dark themes.

### Design
- **Weather condition visualization** — Creating distinct, beautiful visual representations for 8 weather conditions (clear, partly cloudy, cloudy, fog, drizzle, rain, snow, thunderstorm) is a significant design effort.
- **Responsive motion** — Animations need to work across mobile, tablet, and desktop breakpoints without being overwhelming on smaller screens.
- **Loading states** — Designing smooth loading → content transitions that feel natural rather than jarring.
- **Component decomposition** — The monolithic `page.tsx` (all UI in one file) needs careful extraction into components while preserving the existing state management and hook usage.

### Dependencies to Add
- **Animation library**: `motion` (formerly `framer-motion`) — React animation library
- **Icon library**: Consider `lucide-react` or custom SVG weather icons
- **Potentially**: `three.js` / `@react-three/fiber` if pursuing 3D weather visualizations (like base.org)

---

## Notes

### Data Flow (Preserved — Do Not Modify)

```
User Interaction
  ├─→ Page Load → useLocalStorage → Check saved location
  ├─→ useGeolocation().requestLocation() → Browser geolocation API
  ├─→ User denies → Show city search (useLocationSearch → /api/geocode)
  ├─→ Location acquired → useWeather(lat, lng) → /api/weather
  ├─→ Weather received → useClothingRecommendation(weather) → Pure logic
  ├─→ User toggles °C/°F → useTemperatureUnit → Re-render
  └─→ User refreshes → useWeather.refetch() → Fresh data
```

### Recommended Approach for Implementation

1. **Install motion library** (`npm install motion`) — this is the primary animation dependency
2. **Decompose page.tsx** into smaller components before adding animations
3. **Establish design tokens** — extend CSS custom properties for a richer color palette, spacing scale, and animation timing
4. **Build weather-condition-specific themes** — colors, gradients, and ambient animations per weather type
5. **Implement motion from the ground up** — page transitions, component enter/exit, scroll reveals, micro-interactions
6. **Add weather iconography** — custom SVG or animated icons for each condition
7. **Polish loading states** — skeleton screens, shimmer effects, smooth transitions
8. **Test across devices** — ensure animations perform well on mobile
9. **Respect accessibility** — `prefers-reduced-motion`, focus management, screen reader support
