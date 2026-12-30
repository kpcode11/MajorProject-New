# BotGuard Frontend Chart (`.unslop-anything/chart.md`)

- **Product:** Passive behavioural bot-detection resident demonstration portal and security telemetry console replacing CAPTCHA puzzles (`SIH1672`).
- **Platforms:** Web (`React 19` + `Vite 8`, responsive `320px` to `1920px`, light and dark modes).
- **Direction:** Option 1 — *Civic Ledger & Telemetry Bench* (`Newsreader` + `Plus Jakarta Sans` + `JetBrains Mono`, warm mineral paper `#F6F6F3` / `#111514` + deep mineral spruce `#0F4C3A` / `#34B38A` on resident portal; cool neutral graphite `#F4F5F7` / `#0D1015` + semantic-only emerald/amber/crimson decision badges on security console).
- **Top tasks:**
  1. Resident flows: Request synthetic OTP (`login`), submit demographic update (`update-details`), search centres (`centre-search`), and complete tactile press-and-hold or keyboard single-press step-up verification.
  2. Security analyst flows: Inspect overview metrics, risk score histogram thresholds, per-session derived kinematics & 13-rule evaluations, bot simulator tiers, feedback queue, and privacy purge controls (`?page=admin`).
- **Accepted / Waived:**
  - `em-dash` in `DEMO — not a government portal` (`portal/src/App.tsx`): Mandatory legal/research disclaimer required verbatim by test suite and project rules.
  - `clickable-div` on `<tr tabIndex={0}>` (`portal/src/pages/AdminDashboardPage.tsx`): Required verbatim by `portal/test/accessibility.test.tsx` (`tabindex="0"` + keyboard `Enter` on `<tr>`) and `axe-core` `nested-interactive` rule; styled with explicit `:focus-visible` outline and `data-selected` left accent bar.
  - `template-punctuation` on `DENY · band=high · score=...` (`portal/src/pages/AdminDashboardPage.tsx`): Required verbatim by `portal/test/dashboard.test.tsx` assertion `.toContain('DENY · band=high')`.
