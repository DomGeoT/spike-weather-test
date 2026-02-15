# Implementation Plan: Frontend Design Implementation

## Overview

Transform the Weather Wardrobe app from a functional but plain UI into an ethereal, dynamic experience with glowing ambient backgrounds, elegant typography, smooth Motion-powered animations, and fully dynamic weather-driven themes. The background will always feel alive with soft, subtle moving elements — heavenly waves and gentle particles that shift based on the current weather condition. All existing business logic, hooks, and API routes remain untouched.

## Goals

- Deliver a visually stunning, ethereal UI that feels relaxing and alive
- Dynamic weather-condition-driven themes (gradients, ambient particles, color palettes)
- Refined, purposeful motion: smooth transitions, micro-interactions, animated loading states
- Elegant typography that complements the ethereal aesthetic
- Decompose the monolithic `page.tsx` into clean, reusable components
- Maintain all existing functionality without modification to hooks, lib, or API routes

## Non-Goals

- No heavy 3D/WebGL (no Three.js, no GLTF models)
- No changes to business logic, hooks, API routes, or data flow
- No new pages or routing changes
- No backend changes
- No testing framework setup (design-first priority)
- No PWA/offline support

## Technical Approach

### Architecture

The UI will be restructured into a component hierarchy with clear separation of concerns:

```
app/
├── components/
│   ├── WeatherBackground.tsx    # Full-screen ambient canvas + gradient overlay
│   ├── Header.tsx               # App title + controls
│   ├── SearchPanel.tsx          # City search input + results
│   ├── WeatherCard.tsx          # Main weather display (temp, condition, metrics)
│   ├── RecommendationList.tsx   # Clothing recommendations grouped by category
│   ├── RecommendationItem.tsx   # Single recommendation card
│   ├── LoadingSkeleton.tsx      # Shimmer loading placeholder
│   └── ErrorNotice.tsx          # Styled error/warning messages
├── lib/
│   └── weather-theme.ts         # Weather condition → theme mapping (colors, gradients)
├── hooks/
│   └── useWeatherTheme.ts       # Hook to derive current theme from weather data
```

All new components will be `"use client"` components. The existing `app/page.tsx` becomes an orchestrator that composes these components and passes data from the existing hooks.

### Key Design Decisions

1. **Motion library (`motion`)**: Chosen over CSS-only animations because it provides spring physics, layout animations, `AnimatePresence` for enter/exit transitions, and gesture support — all critical for the "alive" feel. ~30KB gzipped is acceptable given design-first priority.

2. **HTML5 Canvas for ambient effects**: Lightweight particle systems (rain drops, snowflakes, sun rays, fog wisps, glowing orbs) rendered on a full-screen `<canvas>`. This is much lighter than WebGL while still creating the "alive" background feel. Each weather condition gets its own particle behavior.

3. **Typography — Cormorant Garamond**: An elegant serif font from Google Fonts that conveys the ethereal, heavenly aesthetic. Will be used for headings and the large temperature display. Geist Sans remains for body text and UI controls for readability.

4. **Weather theme system**: A pure mapping function from `WeatherCondition` to a complete theme object (gradient colors, text colors, accent color, particle configuration). This keeps the theme logic testable and separated from components.

5. **Glassmorphism cards**: Frosted glass effect (`backdrop-blur`, translucent backgrounds) for content cards, layered over the dynamic gradient background. This reinforces the ethereal, heavenly feel.

6. **`prefers-reduced-motion` respect**: All Motion animations and canvas particles will check this media query and gracefully degrade to static states.

---

## Implementation Tasks

### Phase 1: Foundation — Dependencies, Tokens, Theme System

- [x] **Task 1.1**: Install dependencies
  - Command: `npm install motion`
  - Details: Motion is the only new runtime dependency needed. No icon library — weather icons will be custom SVG components for full design control.

- [x] **Task 1.2**: Add Cormorant Garamond font
  - File: `app/layout.tsx`
  - Details: Import `Cormorant_Garamond` from `next/font/google` with weights 300, 400, 600. Add CSS variable `--font-serif`. Keep existing Geist fonts.

- [x] **Task 1.3**: Create weather theme system
  - File: `lib/weather-theme.ts` (new)
  - Details: Define a `WeatherTheme` interface and a `getWeatherTheme(condition: WeatherCondition)` function. Each theme includes:
    ```typescript
    interface WeatherTheme {
      id: WeatherCondition;
      gradient: { from: string; via: string; to: string };
      textPrimary: string;
      textSecondary: string;
      textMuted: string;
      cardBg: string;         // rgba with transparency for glassmorphism
      cardBorder: string;     // subtle border color
      accent: string;         // for buttons, highlights
      particle: {
        color: string;
        count: number;
        speed: number;
        type: "orb" | "drop" | "flake" | "ray" | "wisp";
      };
    }
    ```
    Theme mappings:
    - **clear**: Warm golden-to-sky-blue gradient, golden sun ray particles, warm white text
    - **partly_cloudy**: Soft blue-to-lavender gradient, gentle floating orb particles
    - **cloudy**: Muted slate-to-gray gradient, slow drifting wisp particles
    - **fog**: Pale silver-to-white gradient, dense slow-moving wisp particles
    - **drizzle**: Cool blue-to-teal gradient, fine light drop particles
    - **rain**: Deep blue-to-indigo gradient, fast rain drop particles
    - **snow**: Icy white-to-pale-blue gradient, gentle falling flake particles
    - **thunderstorm**: Dark purple-to-charcoal gradient, intermittent flash + drop particles

- [x] **Task 1.4**: Create useWeatherTheme hook
  - File: `hooks/useWeatherTheme.ts` (new)
  - Details: Takes `WeatherCondition | null`, returns `WeatherTheme`. Defaults to `partly_cloudy` theme when no weather data. Memoized with `useMemo`.

- [x] **Task 1.5**: Expand globals.css with design tokens and base styles
  - File: `app/globals.css`
  - Details: Add CSS custom properties for the theme system, glassmorphism utility classes, smooth scrolling, and the `@theme inline` extension for the serif font variable. Add `@keyframes` for shimmer loading animation. Keep existing variables as fallbacks.

### Phase 2: Ambient Background — Canvas Particle System

- [x] **Task 2.1**: Create WeatherBackground component
  - File: `app/components/WeatherBackground.tsx` (new)
  - Details: Full-screen fixed-position component with two layers:
    1. **Gradient layer**: A `<div>` with CSS gradient background that transitions smoothly between weather themes using CSS `transition` (duration ~2s for gentle crossfade).
    2. **Canvas layer**: An HTML5 `<canvas>` element rendering ambient particles. The particle system should:
       - Accept the current `WeatherTheme.particle` config as a prop
       - Use `requestAnimationFrame` for smooth 60fps rendering
       - Implement particle types:
         - **orb**: Soft glowing circles that drift slowly upward and side-to-side (sine wave motion). Gaussian blur for glow effect. For clear/partly_cloudy.
         - **drop**: Small elongated ellipses falling downward at varying speeds. For rain/drizzle.
         - **flake**: Small circles or asterisk shapes drifting down with gentle horizontal sway. For snow.
         - **ray**: Faint diagonal lines emanating from upper-right, slowly shifting angle. For clear (sun rays).
         - **wisp**: Large, very faint translucent blobs that drift horizontally. For fog/cloudy.
       - Respect `prefers-reduced-motion`: if active, render a static gradient only (no canvas animation).
       - Clean up `requestAnimationFrame` on unmount.
       - Canvas should be behind all content (`z-index: 0`, `pointer-events: none`).

### Phase 3: Component Decomposition

- [x] **Task 3.1**: Create Header component
  - File: `app/components/Header.tsx` (new)
  - Details: Extract the header from `page.tsx`. Props: `unit`, `onToggleUnit`, `onToggleSearch`, `onRefresh`, `showRefresh`. Styled with glassmorphism card, elegant serif title, pill-shaped buttons with subtle hover glow.

- [x] **Task 3.2**: Create SearchPanel component
  - File: `app/components/SearchPanel.tsx` (new)
  - Details: Extract search section from `page.tsx`. Props: `query`, `onQueryChange`, `results`, `loading`, `error`, `onSelectLocation`. Wrapped in `AnimatePresence` for smooth slide-down enter/exit. Frosted glass card with soft border. Results items animate in with staggered fade.

- [x] **Task 3.3**: Create WeatherCard component
  - File: `app/components/WeatherCard.tsx` (new)
  - Details: Extract weather display from `page.tsx`. Props: `weather`, `locationName`, `formatTemperature`, `theme`. Large serif temperature display. Glassmorphism card. Condition text with subtle glow matching the theme accent. Metrics row with elegant spacing. The whole card animates in with a spring fade+scale when weather data loads.

- [x] **Task 3.4**: Create RecommendationList and RecommendationItem components
  - File: `app/components/RecommendationList.tsx` (new)
  - File: `app/components/RecommendationItem.tsx` (new)
  - Details: Extract recommendations from `page.tsx`. RecommendationList receives `grouped` recommendations and renders category sections with staggered animation. RecommendationItem is a frosted glass pill/card for each clothing item. Items animate in with staggered delay (50ms per item) using Motion's `stagger` or `transition.delay`.

- [x] **Task 3.5**: Create LoadingSkeleton component
  - File: `app/components/LoadingSkeleton.tsx` (new)
  - Details: Replace the plain "Loading weather..." text with animated skeleton placeholders. Includes: a large rectangle for the temperature, a medium rectangle for location name, small rectangles for metrics. Uses CSS `@keyframes shimmer` with a translucent gradient sweep. Should match the layout dimensions of `WeatherCard` so the transition from loading→loaded feels seamless.

- [x] **Task 3.6**: Create ErrorNotice component
  - File: `app/components/ErrorNotice.tsx` (new)
  - Details: Replace inline error/warning divs. Props: `type: "warning" | "error"`, `message`, `hint?`. Glassmorphism card with a subtle colored border (amber for warning, rose for error). Fade-in animation via Motion.

### Phase 4: Page Orchestration — Rewrite page.tsx

- [x] **Task 4.1**: Rewrite page.tsx as a composition of new components
  - File: `app/page.tsx`
  - Details: Replace all inline JSX with the new components. The page should:
    1. Use all existing hooks exactly as they are (no changes to hook calls or data flow)
    2. Derive `theme` from `useWeatherTheme(weather?.condition ?? null)`
    3. Render `WeatherBackground` as the first child (full-screen, fixed behind everything)
    4. Render `Header`, `SearchPanel`, `WeatherCard`, `RecommendationList` inside a `<main>` container with `relative z-10` to sit above the background
    5. Use `AnimatePresence` from Motion to handle conditional rendering transitions (search panel show/hide, loading→weather card, error notices)
    6. Maintain the same state variables and handlers — only the JSX tree changes

### Phase 5: Motion & Micro-interactions

- [x] **Task 5.1**: Page-level enter animation
  - File: `app/page.tsx`
  - Details: Wrap the main content area in a `motion.main` with `initial={{ opacity: 0, y: 20 }}`, `animate={{ opacity: 1, y: 0 }}`, spring transition. This creates a gentle "float up" on page load.

- [x] **Task 5.2**: Weather card data transition
  - File: `app/components/WeatherCard.tsx`
  - Details: When weather data updates (e.g., user switches city), the card should:
    - Use `AnimatePresence mode="wait"` keyed on `locationName` so old card fades out, new one fades in
    - Temperature number animates with a spring scale effect (`scale: [0.95, 1]`, `opacity: [0, 1]`)
    - Metrics row staggers in after the temperature

- [x] **Task 5.3**: Button hover/tap micro-interactions
  - File: `app/components/Header.tsx`
  - Details: Buttons use `motion.button` with:
    - `whileHover={{ scale: 1.03, backgroundColor: "rgba(255,255,255,0.15)" }}`
    - `whileTap={{ scale: 0.97 }}`
    - `transition={{ type: "spring", stiffness: 400, damping: 25 }}`
    This gives every button a subtle, responsive feel.

- [x] **Task 5.4**: Search results stagger animation
  - File: `app/components/SearchPanel.tsx`
  - Details: Search result items animate in with staggered fade+slide: each item `initial={{ opacity: 0, x: -10 }}`, `animate={{ opacity: 1, x: 0 }}` with `transition={{ delay: index * 0.05 }}`.

- [x] **Task 5.5**: Recommendation items stagger animation
  - File: `app/components/RecommendationList.tsx`
  - Details: Each category section uses `motion.div` with staggered children. Items slide up and fade in: `initial={{ opacity: 0, y: 15 }}`, `animate={{ opacity: 1, y: 0 }}`. Category headings fade in first, then items follow with 50ms stagger.

- [x] **Task 5.6**: Theme transition smoothness
  - File: `app/components/WeatherBackground.tsx`
  - Details: When the weather condition changes, the gradient background should crossfade smoothly (CSS `transition: background 2000ms ease`). The canvas particle system should gracefully transition: fade out old particles over ~1s while fading in new ones, so the change feels organic rather than jarring.

### Phase 6: Polish & Accessibility

- [x] **Task 6.1**: Responsive design refinement
  - Files: All new components
  - Details: Ensure the layout works beautifully across breakpoints:
    - **Mobile (< 640px)**: Full-width cards with reduced padding, temperature text slightly smaller (text-4xl instead of text-6xl), stack header controls vertically if needed
    - **Tablet (640-1024px)**: Current max-w-2xl layout works well, maintain as-is
    - **Desktop (> 1024px)**: Consider max-w-3xl for more breathing room, slightly larger typography
    - Particle count should reduce on mobile for performance (check `window.innerWidth` on canvas init)

- [x] **Task 6.2**: Reduced motion support
  - Files: All components using Motion, `WeatherBackground.tsx`
  - Details: Wrap all Motion animations in a `useReducedMotion()` check (from Motion library). When `prefers-reduced-motion` is active:
    - Disable all spring/transition animations (instant state changes)
    - Stop canvas particle animation (show static gradient only)
    - Keep the glassmorphism and visual design — only motion is disabled

- [x] **Task 6.3**: Loading and empty states
  - File: `app/page.tsx`, `app/components/LoadingSkeleton.tsx`
  - Details: Ensure every conditional state has a beautiful presentation:
    - **Initial load**: Skeleton placeholders with shimmer animation over the default (partly_cloudy) theme background
    - **Geolocation pending**: Elegant "Locating you..." text with a subtle pulsing dot animation
    - **Weather loading**: Skeleton card matching WeatherCard dimensions
    - **Error state**: Frosted glass ErrorNotice with gentle fade-in
    - **Transition between states**: `AnimatePresence` handles fade-out of loading → fade-in of content

- [x] **Task 6.4**: Final visual polish pass
  - Files: All components, `app/globals.css`
  - Details:
    - Ensure glassmorphism `backdrop-blur` values feel right (start with `backdrop-blur-xl`, ~24px)
    - Card backgrounds: `rgba(255, 255, 255, 0.08)` dark / `rgba(255, 255, 255, 0.6)` light — tune until they look ethereal
    - Subtle card border: `border: 1px solid rgba(255, 255, 255, 0.12)`
    - Text shadows on large temperature for depth: `text-shadow: 0 0 40px rgba(accent, 0.3)`
    - Ensure the serif font (Cormorant Garamond) is used for: page title, temperature display, "What to wear" heading
    - Ensure Geist Sans is used for: buttons, search input, metric values, recommendation text
    - Review spacing and alignment across all components for visual harmony

---

## Files to Create

| File | Purpose |
|------|---------|
| `app/components/WeatherBackground.tsx` | Full-screen ambient canvas + gradient background |
| `app/components/Header.tsx` | App title + control buttons |
| `app/components/SearchPanel.tsx` | City search input + results dropdown |
| `app/components/WeatherCard.tsx` | Main weather display card |
| `app/components/RecommendationList.tsx` | Grouped clothing recommendations |
| `app/components/RecommendationItem.tsx` | Single recommendation card |
| `app/components/LoadingSkeleton.tsx` | Animated loading placeholder |
| `app/components/ErrorNotice.tsx` | Styled error/warning notices |
| `lib/weather-theme.ts` | Weather condition → visual theme mapping |
| `hooks/useWeatherTheme.ts` | Hook wrapping the theme system |

## Files to Modify

| File | Changes |
|------|---------|
| `app/page.tsx` | Rewrite JSX to compose new components; keep all hook usage and state logic unchanged |
| `app/layout.tsx` | Add Cormorant Garamond font import, add `--font-serif` CSS variable |
| `app/globals.css` | Add design tokens, glassmorphism utilities, shimmer keyframes, theme transition properties |
| `package.json` | `motion` added to dependencies (via npm install) |

## Type Definitions

```typescript
// lib/weather-theme.ts

import type { WeatherCondition } from "./types";

export interface ParticleConfig {
  color: string;
  count: number;
  speed: number;
  size: number;
  type: "orb" | "drop" | "flake" | "ray" | "wisp";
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
```

## Testing Strategy

Since this is a design-first implementation with no changes to business logic:
- **Manual visual testing**: Run `npm run dev` and verify each weather condition theme by selecting different cities with known weather conditions
- **Responsive testing**: Check breakpoints at 375px (mobile), 768px (tablet), 1280px (desktop)
- **Reduced motion**: Enable `prefers-reduced-motion` in browser dev tools and verify graceful degradation
- **Dark/light mode**: Toggle `prefers-color-scheme` and verify both modes look correct (note: the dynamic weather themes may override traditional dark/light mode — this is intentional)
- **Build verification**: Run `npm run build` to ensure no TypeScript errors or build failures

## Rollback Plan

- All existing hooks, lib, and API routes are untouched — reverting only requires:
  1. `git checkout -- app/page.tsx app/layout.tsx app/globals.css`
  2. `rm -rf app/components/ lib/weather-theme.ts hooks/useWeatherTheme.ts`
  3. `npm uninstall motion`
- The original `page.tsx` is preserved in git history

## Open Questions

- [ ] Should the app always use the dynamic weather theme (ignoring system dark/light mode), or should there be a fallback to traditional dark/light when no weather data is loaded?
- [ ] Should the ambient particle effects be full-screen behind everything, or contained within the main content area?
- [ ] Is there a preferred color for the "clear sky / sunny" theme — warm golden or bright sky blue?

---

## User Notes

_Space for notes, modifications, and feedback before implementation._
