You are improving the frontend of my repository `passive-bot-guard` (SIH1672: Passive, behaviour-based bot detection replacing CAPTCHA). I have weak design intuition, so YOU must act as the lead art director, motion designer, and frontend engineer — making strong, tasteful, non-generic visual decisions instead of asking vague open-ended design questions.

### 1. HARD CONSTRAINTS (DO NOT VIOLATE)
- **Zero backend / ML / SDK logic changes.** Do NOT edit `backend/`, `ml/`, `simulator/`, `loadtest/`, `config/`, API routes (`/v1/*`, `/portal-api/*`, `/admin/*`), Pydantic schemas, or `sdk/` collection/privacy code. Only touch `portal/` and `dashboard/` (and `docs/accessibility.md` or frontend docs if needed).
- **Preserve all contracts & privacy rules:**
  - Keep `BotGuardProvider`, `useBotGuard()`, nonce/assess/challenge calls, and all data bindings intact.
  - Never display raw numerical risk scores inside `portal/` — only client-visible `band` (`low`/`medium`/`high`) and `decision`.
  - Keep the visible `"DEMO — not a government portal"` label on `portal/`. Do NOT imitate real UIDAI branding, logos, or real government ID formats.
  - Never invent fake statistics, fake testimonials, or fake evaluation metrics. Use live backend data, or clean empty/loading/error states when the API is offline.
  - Never store, log, or display typed characters, form values, or raw mouse/key traces inside the UI.
- **Keep repo discipline:** Check `AGENTS.md`, `HANDOFF.md`, and `PROGRESS.md` first (run `python scripts/status.py` if it exists). Do not break `portal/` or `dashboard/` builds, tests, or E2E selectors/labels.
- **Do NOT use flagged skills:** Strictly ignore `design-taste-frontend`, `design`, `ui-styling`, and `superdesign`.
- **Safe skills to use:** `frontend-design`, `ui-ux-pro-max`, `design-system`, `gsap-core`, `gsap-react`, `gsap-scrolltrigger`, `gsap-performance`, `choreograph`, `genjutsu` (cast mode), `threejs-react-three-fiber`, `threejs-geometry`, `threejs-materials`, `threejs-interaction`, `threejs-performance`, and `unslop-anything` (if a skill path isn't auto-loaded, read it from `~\.agents\skills\<name>\SKILL.md` or `.agents/skills/unslop-anything`).

### 2. ANTI-AI-SLOP ART DIRECTION RULES
- Strictly avoid: purple/pink/cyan neon gradients, glowing card borders, glassmorphism overload, sparkle/rocket/shield emojis, generic "AI-Powered" badges, dark hacker matrix clichés, and noisy animated backgrounds behind forms or tables.
- Split visual personality by purpose:
  1. **`portal/` (Resident Demo Portal):** Trustworthy, editorial civic/utility aesthetic — crisp off-white/stone surface (or deep slate editorial), strong display + readable body font pairing (max 2 font families + 1 mono for IDs/timestamps), high WCAG AA+ contrast, generous whitespace.
  2. **`dashboard/` (Admin Observability UI):** Calm, high-density engineering instrument (Linear/Stripe/Datadog quality) — neutral surfaces, hairline borders, `tabular-nums`, semantic-only status colors (`allow` = restrained emerald, `challenge` = warm amber, `deny` = muted crimson), clean custom-styled Recharts tooltips and threshold lines.
- **Rule of motion:** One signature moving moment per page; keep everything else calm, crisp, and fast.
- **3D & Scroll guardrails:**
  - Keep any 3D strictly on the **`portal/` landing page hero** (never on forms, step-up challenge, or `dashboard/` tables/charts).
  - If WebGL/3D is appropriate, build one lightweight, abstract geometric object in React Three Fiber (for example, a finely lit brushed-slate/glass lattice prism or subtle kinetic ribbon field that responds passively to pointer movement and scroll progress, illustrating passive motion verification without cheesy locks/padlocks/hacker globes).
  - Always set `pointer-events: none` on decorative canvases so they never interfere with SDK mouse/scroll collectors, lazy-load with `React.lazy` + Suspense + WebGL error boundary, and provide a static CSS/SVG fallback for headless browsers or `prefers-reduced-motion: reduce`.
  - Use GSAP + ScrollTrigger (properly cleaned up with `useGSAP` / `gsap.context()` in React) for restrained scroll choreography on the landing page, plus smooth physical press feedback on the `press-and-hold` (0.8–1.5s) step-up challenge button.
- **Accessibility non-negotiables:** Preserve keyboard-only navigation (Tab, Enter, Space alternative on the press-and-hold challenge), visible focus rings, large touch targets with zero hover dependence on mobile, proper labels/ARIA attributes, and zero layout shift (CLS) when data loads.

### 3. WORKFLOW (EXECUTE IN STRICT GATES)

**GATE 1 — Audit & Design Plan (DO NOT EDIT CODE YET)**
1. Inspect `portal/package.json`, `dashboard/package.json`, existing routes/pages/components, Tailwind/CSS setup, and test scripts. Check what animation/3D packages are already installed (list any new packages you would install, such as `gsap`, `three`, `@react-three/fiber`, `@react-three/drei`, keeping bundle size modest).
2. Run a read-only visual & UX audit of the current `portal/` and `dashboard/` (also applying `unslop-anything` review mode if available). Report an explicit score out of 24 and list every current AI-slop tell, spacing/hierarchy flaw, and accessibility risk.
3. Using `frontend-design`, `ui-ux-pro-max`, and `design-system`, present **3 distinct, concrete visual directions** tailored to `passive-bot-guard` (each with: vibe name, exact hex palette for light/dark surfaces + 3 semantic status colors, font pairing, layout structure for `portal/` vs `dashboard/`, and which direction YOU recommend best and why).
4. Include a short **Motion & 3D Plan**:
   - Exact single hero 3D object concept + fallback strategy (or say honestly if current dependencies make 2D canvas/SVG smarter).
   - Scroll-triggered sequence on `portal/` landing page (element, trigger, duration, easing).
   - Micro-interactions on Resident Login, Update Details, Centre Search, Press-and-Hold Challenge, and `dashboard/` tabs/drawers/charts.
5. **STOP HERE and wait for me to reply** with my chosen direction (e.g., "Option 1 + 3D hero") before installing packages or editing any source file.

**GATE 2 — Build, Animate & Verify (Run only after I approve)**
1. Implement design tokens, typography, layout, and component styling cleanly across `portal/` (`landing`, `Resident login` / Send OTP, `Update details`, `Centre search`, `press-and-hold` step-up challenge) and `dashboard/` (`Overview`, `Score distribution histogram`, `Session detail`, `Simulator results`, `Feedback queue`, `Privacy panel`).
2. Add the approved GSAP scroll choreography, tactile step-up progress interaction, and optional lazy-loaded 3D hero with `prefers-reduced-motion` + WebGL fallback.
3. Run `unslop-anything` review → fix any remaining AI-slop tells without rewriting clean sections or altering data bindings → show a **before-and-after score out of 24** and concise change summary.
4. Run `npm run build` and existing frontend tests/lint checks in both `portal/` and `dashboard/` (plus `python scripts/tasks.py test-fast` if available) and verify zero backend files were modified (`git status` / `git diff --stat`). Confirm no `backend/`, `ml/`, or `sdk/` files changed.
5. Update `HANDOFF.md` / `PROGRESS.md` only if repo rules require logging frontend polish, and summarize how to run and inspect both apps locally (desktop + mobile viewport).