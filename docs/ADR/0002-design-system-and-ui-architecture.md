# ADR 0002 — Design System & UI Architecture ("Atelier Obsidian & Alabaster")

- **Date:** 2026-11-29
- **Status:** Accepted (Phase 2)

## Context
GenX's current UI mixes prototype styling across individual page CSS modules with a sparse `@genx/ui-kit` package (only 8 basic components, lime-on-charcoal defaults, no `Sheet`, `ActionMenu`, `Skeleton`, `EmptyState`, `Switch`, or shared `MediaViewer`, and render-blocking `@import url(...)` Google Fonts in `globals.css`). To reach agency-grade visual quality and full Instagram web parity across 7 sections while keeping CSS fast and zero-CLS, we need a cohesive design foundation.

## Decision
1. **Visual Direction ("Atelier Obsidian & Alabaster"):**
   - Default theme: **Obsidian (`dark`)** — `#09090B` obsidian canvas, `#121215` surface, `#1A1A1F` elevated surface, `#F7F6F2` warm ivory ink, `#8E8E98` secondary slate, `#FF5232` electric vermilion accent (`#FFFFFF` accessible ink), warm vermilion-amber-rose unseen story ring gradient, and `#22C55E` emerald close-friends ring.
   - Light theme: **Alabaster (`light`)** — `#FAF9F6` warm gallery paper, `#FFFFFF` surface, `#F2F0EB` elevated surface, `#111113` ink, `#64646E` muted ink, `#D9381E` WCAG-AA deep vermilion accent.
   - Preserve existing `neon`, `cyberpunk`, and `system` theme keys for backward compatibility.
2. **Typography (`next/font/google`):**
   - `Plus Jakarta Sans` (`--font-sans`) for crisp, geometric UI legibility.
   - `Instrument Serif` (`--font-display`) for the `GenX` editorial wordmark and feature display headings.
   - `JetBrains Mono` (`--font-mono`) with `tabular-nums` for counters, timestamps, and scrubbers.
3. **Styling & Primitives:**
   - Keep **CSS Modules + CSS Custom Properties** in `@genx/ui-kit` (zero runtime CSS-in-JS overhead, zero Tailwind migration churn, strict CSP compatibility).
   - Standardize iconography on `lucide-react` (`1.75px` stroke default, `2.1px` active).
   - Expand `@genx/ui-kit` with `Sheet`, `ActionMenu`, `Skeleton` (`PostCardSkeleton`, `StoryTraySkeleton`), `EmptyState`, `IconButton`, `Switch`, `MediaViewer`, and ring-aware `Avatar`.

## Alternatives Considered
- **Adopting Tailwind CSS + Radix/shadcn:** Would require rewriting all existing CSS Modules and dual-maintaining styling systems across 35 routes. CSS Modules + typed design tokens give tighter control over bundle size, CSS specificity, and multi-theme variables.
- **Keep existing `#d7fa3d` acid-lime palette:** High-saturation lime-on-charcoal clashes with photography/video skin tones in an Instagram-class media feed; warm vermilion + neutral obsidian/alabaster lets user photography lead.

## Consequences
- Every new and rebuilt section imports primitives and tokens from `@genx/ui-kit` rather than duplicating modal/sheet/skeleton/menu markup.
- All theme variables sync cleanly onto `document.documentElement.style` for portals (`Modal`, `Sheet`, `Toast`).
