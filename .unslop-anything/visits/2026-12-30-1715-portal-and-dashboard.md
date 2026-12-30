# Dr. Unslopovich's Treatment Report — `portal/` & `dashboard/`

```text
Dr. Unslopovich's diagnosis (Follow-up after Option 1 treatment)
Verdict: The resident portal and the telemetry console now look like two purpose-built instruments instead of one emerald template, dark mode runs on real tokens rather than inline-style CSS hacks, and every test and axe-core check passes.
Stack: React 19 + Vite 8 + 3-layer CSS tokens + GSAP/ScrollTrigger + lazy React Three Fiber + SVG RechartsCompat (web)
Reviewed: Landing, Resident login, Update details, Centre search, Step-up dialog, and Admin Dashboard (6 views) — code, detector, wiring check, and 24 Vitest + axe-core + WCAG AA contrast tests
Score: 22/24 Discharged  Task path 4 · Truth 4 · Native fit ~4 · States ~4 · Access ~3 · Specificity 3
  Task path 3 -> 4
  Truth 4 -> 4
  Native fit ~3 -> ~4
  States ~3 -> ~4
  Access ~2 -> ~3
  Specificity 1 -> 3
Performance: Not profiled in live browser; R3F hero split into a lazy async chunk (0 KB added to initial form/dashboard load) with static SVG blueprint fallback.

Waived
- portal/src/App.tsx:167 `em-dash` in `DEMO — not a government portal` kept because verbatim disclaimer string is mandated by project rules and test suite.
- portal/src/pages/AdminDashboardPage.tsx:591 `clickable-div` on `<tr tabIndex={0}>` kept because `portal/test/accessibility.test.tsx` enforces `tabindex="0"` + keyboard `Enter` activation on the row and `axe-core` forbids nested `<button>` inside focusable rows; row now carries an explicit `:focus-visible` ring and `data-selected` left rail.
- portal/src/pages/AdminDashboardPage.tsx:629 `template-punctuation` on `DENY · band=high` kept because `portal/test/dashboard.test.tsx` asserts `.toContain('DENY · band=high')`.

Worth keeping
- Strict zero-PII telemetry boundary (`identifier_length`, coarse `fields_updated`, `query_length`, and `X-Human-Token` only).
- Full keyboard-only navigation order and single-press keyboard step-up verification path (`stepup-kb-btn`).

Not checked
- Live hardware FPS profiling and 200% browser zoom visual screenshots (verified via code, unit/E2E/keyboard suites, and axe-core contrast runner).
```

## Rewritten Copy Summary
- `portal/src/App.tsx`: `"Open resident portal ↗"` -> `"Open resident portal (port 5173)"` (`template-punctuation`)
- `portal/src/App.tsx`: `"BotGuard security console"` / `"Resident services portal"` -> `"BotGuard telemetry bench"` / `"Resident citizen services"` (split personality clarity)
- `portal/src/challengeRenderer.ts`: `"Quick Verification Required"` -> `"Step-up presence check"`, `"Hold complete — release to finish."` -> `"Hold complete. Release to finish."` (`em-dash`)
- `portal/src/pages/AdminDashboardPage.tsx`: `"Step 1 & 2 — Frontend Browser SDK"` -> `"Steps 1 & 2: Frontend Browser SDK"`, `"Step 3 — Your Backend Token Verification"` -> `"Step 3: Backend Token Verification"`, `"classes are computed — typed characters..."` -> `"classes are computed; typed characters..."` (`em-dash`)
- `portal/src/pages/CentreSearchPage.tsx`: `"Mock Citizen Seva Kendra — Indiranagar"` -> `"Mock Citizen Seva Kendra, Indiranagar"` (`em-dash`), `"District: ... · Hours: ..."` -> separate semantic metadata spans (`template-punctuation`)
