# HANDOFF.md

- **Last updated:** 2026-11-23
- **Branch:** `main`
- **Current phase:** Phase 10 — Final evaluation, documentation, and release (`docs/plan/phase_10.md`)
- **Last completed tasks:** `P10-09` (Claims checker, `385510b`), `P10-11` (Release metadata: MIT `LICENSE`, `CITATION.cff`, git tag `v1.0.0`), `P10-12` (Portal UI design system)
- **Remaining TODO task:** `P10-10` — Demo-video script (`docs/demo_script.md`; human records the video `[HUMAN]`)

## What was just done
- **P10-09 (`385510b`):** Added `scripts/check_claims.py`, wired it into `.github/workflows/ci.yml`, added 3 tests in `ml/tests/test_check_claims.py`, fixed stale keyboard hyperparameters in `docs/model_card.md` and unbacked table cells in `README.md`, and saved `results/system/claims_check.json`.
- **P10-11:** Added MIT `LICENSE`, CFF 1.2.0 `CITATION.cff` (`v1.0.0`), updated `README.md` licence/citation links, verified `check_claims.py` + `lint` + `test-fast`, committed, and created annotated git tag `v1.0.0`.
- **P10-12 (`e3a70c4`):** Applied the shared portal design contract in `portal/Design.md` to the resident portal shell and landing page. Added semantic CSS variables, responsive service cards, accessible focus treatment, reduced-motion support, and kept all existing navigation/test contracts intact. Verified portal tests, typecheck, lint, and production build.
- **Impeccable polish (`03eae57`):** Removed the overused Inter font finding and unified Resident login, Update details, and Centre search with the portal token and component styles. Verified desktop/mobile renders at 1440×900 and 390×844, then ran the Impeccable detector (0 findings), portal tests/lint/build, and the repository fast suite.
- **Theme polish (`ebfcba2`):** Added persisted light/dark theme switching, normalized portal typography and line-height, and replaced the security console's black card treatment with warmer neutral surfaces. Verified 24 portal tests, accessibility contrast, lint, build, detector, and fast-suite checks.
- **Impeccable doctor and top-navbar theme (`d761be5`):** Ran `/impeccable doctor`, minimized the portal design source, repaired stale design paths and missing color guidance, moved the light/dark toggle into the top header, removed the landing eyebrow, and corrected dark-theme privacy text contrast. Verified 24 portal tests, lint, build, and the fast suite.
- **Claims-check fix (`c3ddca4`):** Hardened canonical headline validation against exact-string, comma, and rounding differences across Windows/Linux. Added explicit canonical-failure diagnostics to the real-repository test. Verified claims tests, full lint, and the complete fast suite.
- **SDK size claim repair (`0afa338`):** Fresh CI setup rebuilt the SDK to ESM `16.22 KB` and UMD `14.86 KB` gzip. Synchronized README, status brief, system result artifacts, report assets, and claims report; claims check passes `14/14`, and lint/fast tests pass.
- **Civic Ledger & Telemetry Bench UI upgrade (`feat/UI`):** Split visual personality between `portal/` (warm mineral paper `#F6F6F3` / `#111514`, `Newsreader` + `Plus Jakarta Sans`, structured civic service directory, lazy-loaded R3F Kinematic Harmonic Prism hero with SVG blueprint fallback, GSAP `useGSAP` scroll pipeline, and custom tactile press-and-hold step-up renderer) and `dashboard/` (cool graphite Telemetry Bench `#F4F5F7` / `#0D1015`, `JetBrains Mono` `tabular-nums`, semantic `allow`/`challenge`/`deny` pills, and interactive SVG chart tooltips). Verified 0 `unslop-anything` findings, `record.js --check` (`70/70` test IDs kept), `npm run lint`, `npm test` (24/24 + `axe-core`), `npm run build`, `check_claims.py` (`14/14`), and `python scripts/tasks.py test-fast` with zero `backend/`, `ml/`, or `sdk/` edits.

## Exact next step
1. Complete `P10-10` (`docs/demo_script.md`) if desired, and obtain `[HUMAN]` sign-off on final results text and demo recording.
2. Push the portal UI commit and `v1.0.0` tag when ready.
