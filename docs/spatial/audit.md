# FIORA Spatial Pager — Project Audit (M0)

## Content & Copy Files
- `src/data/fioraContent.ts`: FIORA identity, Strata/Iris product data, 5 analytical dimensions, 3 essays, card dives, tour steps, boundaries.
- `src/data/physicalPages.ts`: concise panel specs, tab titles, and copy structure per destination.
- `src/data/spatialGraph.ts` & `src/data/analyticalJourneys.ts`: node graph, search metadata, summaries, journey definitions.
- `src/config/siteConfig.ts` & `src/types/index.ts`: env configuration (`VITE_*`) and domain TypeScript interfaces.
- `index.html`: SEO/OG tags, Schema.org JSON-LD, web fonts, static `<noscript>` fallback.

## Public Assets (`public/assets/aistudio/`)
- Films & posters: `strata-web-720p.mp4`, `introducing-fiora-v4_46e9f303.mp4`, `strata-poster.jpg`; `iris-web-720p.mp4`, `Fiora_Iris_Connect_any_camera_with_captions_ebcdb20f.mp4`, `iris-poster.jpg`.
- Social / icons: `og-banner_8eac2458.png`, `favicon-16_eccd28a9.png`, `favicon-32_b4083939.png`, `favicon-48_7c698f2d.png`, `favicon-48_973896a1.png`, `apple-touch-icon_19c3208e.png`, `favicon-512_151bd200.png`.
- Brand marks: `fiora_terminal_wordmark_0b055395.png`, `fiora_grid_logo_full_b8ac66b1.png`, `fiora_grid_mark_2ad3a548.png`, `fiora_F_mark_878f0236.png`, `app-tile-512_2761330f.png`.

## Reused in Clean Rebuild (`src/spatial/`)
- Ring + depth navigation engine: `src/navigation/destinations.ts`, `navController.ts`, `navCheck.ts`.
- Product copy, SVG diagrams, contact validation/receipt flow, inline film modal (`VideoPlayerModal.tsx`), `HonestyTag.tsx`, `analytics.ts`.
- Seamless 16s Chaos → Order story cycle, quaternion camera math, palette (`#070D17`, `#E59A38`, `#0DD3BC`), Reading view & Search fallback ideas.

## Left Behind (Legacy / Removed)
- Giant monoliths: `SpatialUniverseCanvas.tsx` (2,051 lines), `PhysicalSheetOverlay.tsx` (1,946 lines), `SpatialUniverseApp.tsx` (1,627 lines).
- CSS `matrix3d` slab renderer (`physicalSlabSystem.ts`), multi-card neighbor overlays, tilted form planes, and permanent FPS chaos kill-switch.
- Competing legacy nav/slider components: `SpatialPage.tsx`, `RingNavControls.tsx`, `AmbientLoopControls.tsx`, Chaos/Order range slider.
- Duplicate unreferenced PNG screenshots (`image_*.png`) in `public/assets/aistudio/`.
