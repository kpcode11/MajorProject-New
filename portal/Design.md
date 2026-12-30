---
name: BotGuard Civic Ledger & Telemetry Bench
description: Split-personality design system for SIH1672 passive bot detection — editorial civic utility for residents and dense engineering telemetry for analysts
colors:
  civic-canvas-light: "#f6f6f3"
  civic-surface-light: "#ffffff"
  civic-well-light: "#ecece7"
  civic-border-light: "#d5d6cf"
  civic-ink-light: "#141817"
  civic-muted-light: "#525856"
  civic-cta-light: "#0f4c3a"
  civic-cta-hover-light: "#0a382a"
  civic-canvas-dark: "#111514"
  civic-surface-dark: "#181e1c"
  civic-well-dark: "#202825"
  civic-border-dark: "#2e3835"
  civic-ink-dark: "#eef1ef"
  civic-muted-dark: "#a3ada9"
  civic-cta-dark: "#34b38a"
  bench-canvas-light: "#f4f5f7"
  bench-panel-light: "#ffffff"
  bench-well-light: "#ebeef2"
  bench-border-light: "#d8dce3"
  bench-ink-light: "#11151c"
  bench-muted-light: "#555e6d"
  bench-canvas-dark: "#0d1015"
  bench-panel-dark: "#141820"
  bench-well-dark: "#1b202b"
  bench-border-dark: "#283040"
  bench-ink-dark: "#ebeef5"
  bench-muted-dark: "#949fb1"
  status-allow-light: "#0d7a52"
  status-challenge-light: "#9a5b06"
  status-deny-light: "#ac2432"
typography:
  display:
    fontFamily: "'Newsreader', Georgia, Cambria, 'Times New Roman', serif"
  body:
    fontFamily: "'Plus Jakarta Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
---

# Design System: Civic Ledger & Telemetry Bench

## 1. Split Visual Personality

1. **Resident Demo Portal (`portal/`):** Editorial civic utility. Warm mineral paper (`#F6F6F3` light / `#111514` dark), optical-size `Newsreader` serif display headings paired with `Plus Jakarta Sans` forms, generous reading measure, plain-language privacy receipts, and deep mineral spruce actions (`#0F4C3A` light / `#34B38A` dark).
2. **Security Console (`dashboard/` / `?page=admin`):** High-density engineering telemetry instrument. Cool neutral graphite surfaces (`#F4F5F7` light / `#0D1015` dark), hairline borders, `Plus Jakarta Sans` + `JetBrains Mono` with strict `tabular-nums`, interactive crosshair SVG chart tooltips, and semantic-only status colors.

## 2. Three-Layer Token Architecture

- **Primitive (`--p-*`):** Raw mineral, graphite, spruce, emerald, amber, and oxide-crimson values plus 4px grid spacing and typographic stacks.
- **Semantic (`--bg-*`, `--ink-*`, `--border-*`, `--cta-*`, `--status-*`):** Context-aware aliases switched automatically across `[data-theme='light' | 'dark']` and `[data-surface='civic' | 'console']`.
- **Component (`.portal-*`, `.bench-*`, `.botguard-challenge-*`):** Scoped surfaces, controls, tables, charts, and dialog states with zero inline hex overrides.

## 3. Non-Negotiable Privacy & Accessibility Rules

- Keep `"DEMO — not a government portal"` visible on every screen; never imitate UIDAI or real government branding.
- Never display raw numerical risk scores inside resident flows — only `decision` and `band` (`low` / `medium` / `high`).
- Never store, log, or display typed characters or raw coordinate traces.
- Pair every status color (`allow`, `challenge`, `deny`) with explicit text and distinct shape iconography.
- Maintain 44px minimum touch targets on primary navigation/form controls, visible `:focus-visible` rings, keyboard-only step-up alternative, and `prefers-reduced-motion: reduce` fallbacks.
