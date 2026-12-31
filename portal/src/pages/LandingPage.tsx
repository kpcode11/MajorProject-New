/**
 * Overview tab (`LandingPage.tsx`) for the Mock Resident Self-Service Portal (P7-02).
 *
 * Inspired by the Enlighten / IONIC cinematic cyber-telemetry architecture and tailored 100%
 * to BotGuard's SIH1672 Passive Behavioural Verification theme (Signal Jade / Botanical Spruce):
 *  - Act I: Centered Hero + 3,800-Point 3D GLSL Dot-Matrix Verification Globe + Drifting Packet
 *    Bars & Parallax Telemetry HUDs (`OverviewDotSphereStage`).
 *  - Act II: Scroll-Illuminated Manifesto + 37-Column Cursor-Reactive Fluted Spectral Horizon +
 *    Flush 3-Column Exposed-Hairline Protected Workflows Grid (`goto-login` at Tab #8).
 *  - Act III: Curtain-Framed BotGuard Engine Console & Hooke's-Law Spline Physics Lab
 *    (`TrajectorySandboxDeck`).
 *  - Act IV: Sticky 4-Tab Capability Rail + 4 Split-Screen Emerald-Backlit Interactive Modules
 *    (`OverviewDefenceMatrixDeck`).
 *  - Act V: Asymmetric Full-Spectrum Engineering Stack + Scrubbed Pipeline Telemetry.
 *  - Act VI: 4-Column Numbered Traffic Profile Grid (`+ 001` to `+ 004`).
 *  - Act VII: Command Telemetry Banner with Rising Stepped Spectral Columns.
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { OverviewDefenceMatrixDeck } from '../components/OverviewDefenceMatrixDeck.js';
import { OverviewDotSphereStage } from '../components/OverviewDotSphereStage.js';
import { TrajectorySandboxDeck } from '../components/TrajectorySandboxDeck.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type PortalPageId = 'landing' | 'login' | 'update-details' | 'centre-search' | 'admin';

export interface LandingPageProps {
  onNavigate: (page: PortalPageId) => void;
  theme?: 'light' | 'dark';
}

function FlowBadgeGlyph({ id }: { id: 'login' | 'update-details' | 'centre-search' }): ReactNode {
  if (id === 'login') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M3 13.5V10.5M7.5 15V6.5M12 15V8.5M16.5 15V4.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === 'update-details') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect
          x="3.5"
          y="3.5"
          width="13"
          height="13"
          rx="2.2"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <path d="M6.8 8H13.2M6.8 11.8H11" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3.2" y="4" width="5.6" height="5.2" rx="1" fill="currentColor" />
      <rect x="11.2" y="4" width="5.6" height="5.2" rx="1" fill="currentColor" />
      <rect x="3.2" y="11" width="5.6" height="5.2" rx="1" fill="currentColor" />
      <rect x="11.2" y="11" width="5.6" height="5.2" rx="1" fill="currentColor" />
    </svg>
  );
}

const SERVICE_DIRECTORY: ReadonlyArray<{
  id: Exclude<PortalPageId, 'landing' | 'admin'>;
  indexLabel: string;
  testId: string;
  title: string;
  actionLabel: string;
  description: string;
  routeTag: string;
}> = [
  {
    id: 'login',
    indexLabel: 'Flow 01',
    testId: 'card-login',
    title: 'Resident login',
    actionLabel: 'Open Resident login',
    description:
      'Submit a synthetic 12-digit identifier and dispatch a demo OTP protected against automated credential and SMS-flooding bots.',
    routeTag: 'POST /portal-api/otp/request',
  },
  {
    id: 'update-details',
    indexLabel: 'Flow 02',
    testId: 'card-update-details',
    title: 'Update details',
    actionLabel: 'Open Update details',
    description:
      'Exercise natural multi-field typing and pointer cadence across name, address, PIN code, and district without transmitting raw text.',
    routeTag: 'POST /portal-api/details/update',
  },
  {
    id: 'centre-search',
    indexLabel: 'Flow 03',
    testId: 'card-centre-search',
    title: 'Centre search',
    actionLabel: 'Open Centre search',
    description:
      'Query synthetic citizen enrolment centres by PIN code or district with passive token verification against bulk scrapers.',
    routeTag: 'POST /portal-api/centres/search',
  },
];

const MANIFESTO_SEGMENTS: ReadonlyArray<string> = [
  'BotGuard unifies pointer kinematics,',
  'key-class timing, and browser integrity',
  'inside a 10-second local ring buffer.',
  'The result? Decisions endpoints can prove,',
  'with zero visual puzzles.',
];

// 37 stepped vertical fluted columns peaking at the center like the reference spectral horizon
const SPECTRAL_COLUMNS: ReadonlyArray<number> = Array.from({ length: 37 }, (_, i) => {
  const dist = Math.abs(i - 18) / 18;
  return Number(Math.max(0.16, Math.exp(-dist * dist * 3.4)).toFixed(3));
});

// 20 stepped ascending columns on the right side of the closing Command Banner
const FOOTER_STAIR_COLUMNS: ReadonlyArray<number> = Array.from({ length: 20 }, (_, i) => {
  const t = (i + 1) / 20;
  return Number((0.14 + Math.pow(t, 1.55) * 0.86).toFixed(3));
});

const ENGINEERING_STACK: ReadonlyArray<{
  num: string;
  phaseLabel: string;
  tokenStatus: string;
  title: string;
  detail: string;
}> = [
  {
    num: 'Stage 01',
    phaseLabel: 'ring_buffer: 10.0s',
    tokenStatus: '0 chars collected',
    title: 'Bounded Ring-Buffer SDK',
    detail:
      'Samples pointer curvature, acceleration/jerk moments, and coarse key-class intervals in memory while ignoring typed characters at the DOM boundary.',
  },
  {
    num: 'Stage 02',
    phaseLabel: 'onnx_fusion: < 5.0 ms',
    tokenStatus: '120 mouse + 31 key',
    title: 'Dual-Modality ONNX Runtime',
    detail:
      'Executes LightGBM mouse kinematics and Logistic Regression key-timing models locally in under 5 ms with deterministic fallback protection.',
  },
  {
    num: 'Stage 03',
    phaseLabel: 'rules_r01_r13: active',
    tokenStatus: 'webdriver + trust',
    title: '13 Deterministic Integrity Checks',
    detail:
      'Flags headless user-agents, navigator.webdriver hooks, untrusted synthetic DOM clicks, and impossible zero-dwell form submissions.',
  },
  {
    num: 'Stage 04',
    phaseLabel: 'step_up: 0.8s..1.5s',
    tokenStatus: 'WCAG AA keyboard',
    title: 'Tactile & Single-Key Step-Up',
    detail:
      'Resolves ambiguous or keyboard-only sessions through a brief tactile hold or single Space/Enter verification without image or audio puzzles.',
  },
  {
    num: 'Stage 05',
    phaseLabel: 'x_human_token: signed',
    tokenStatus: 'TTL retention purge',
    title: 'Action-Bound HMAC & Zero-PII Purge',
    detail:
      'Issues short-lived action-scoped tokens for /portal-api/* and enforces automated TTL retention purges with zero raw coordinate storage.',
  },
];

const TRAFFIC_PROFILES: ReadonlyArray<{
  idx: string;
  title: string;
  detail: string;
  cta: string;
  target: PortalPageId;
}> = [
  {
    idx: '+ 001',
    title: 'Routine Residents',
    detail:
      'Natural mouse deceleration and multi-field typing cadence clear passively in the background without interrupting form submission.',
    cta: 'Open Resident Login',
    target: 'login',
  },
  {
    idx: '+ 002',
    title: 'Keyboard & Assistive',
    detail:
      'Full Tab/Enter navigation parity ensures zero pointer travel never triggers an automatic block, with single-key step-up support.',
    cta: 'Open Update Details',
    target: 'update-details',
  },
  {
    idx: '+ 003',
    title: 'Headless & Replay',
    detail:
      'Direct HTTP replay scripts and WebDriver-automated browsers are stopped by single-use nonces and deterministic R01 to R13 checks.',
    cta: 'Open Centre Search',
    target: 'centre-search',
  },
  {
    idx: '+ 004',
    title: 'Security Operators',
    detail:
      'Inspect live score histograms, 3D fusion manifolds, policy threshold simulators, and TTL privacy audit controls in real time.',
    cta: 'Open Security Console',
    target: 'admin',
  },
];

const OVERVIEW_CHAPTER_TAGS: ReadonlyArray<string> = [
  'ACT 01 // DOT-MATRIX GLOBE',
  'ACT 02 // SPECTRAL WORKFLOWS',
  'ACT 03 // ENGINE CONSOLE',
  'ACT 04 // CAPABILITY SUITE',
  'ACT 05 // ENGINEERING STACK',
  'ACT 06 // SESSION PROFILES',
  'ACT 07 // COMMAND TELEMETRY',
];

function ChevronSvg(): ReactNode {
  return (
    <svg className="portal-cta-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LandingPage({ onNavigate, theme = 'dark' }: LandingPageProps): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const scrollFillRef = useRef<HTMLDivElement>(null);
  const scrollPctRef = useRef<HTMLSpanElement>(null);
  const chapterTagRef = useRef<HTMLSpanElement>(null);
  const cursorHudRef = useRef<HTMLSpanElement>(null);
  const spectralHorizonRef = useRef<HTMLDivElement>(null);
  const heroScrollRef = useRef<number>(0);

  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [activeCapIdx, setActiveCapIdx] = useState<number>(0);

  useGSAP(
    () => {
      const scopeEl = rootRef.current;
      if (typeof window === 'undefined' || !window.matchMedia || !scopeEl) return;

      // Guard against headless unit test DOMs (happy-dom) missing SVG transform consolidation
      let supportsSvgConsolidate: boolean;
      try {
        const testG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        supportsSvgConsolidate = typeof testG.transform?.baseVal?.consolidate === 'function';
      } catch {
        supportsSvgConsolidate = false;
      }
      if (!supportsSvgConsolidate) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (window.innerHeight <= 0) return;

        // 1. Scrubbed Overview Scroll Depth Beam + Active Act Telemetry
        if (scrollFillRef.current) {
          gsap.fromTo(
            scrollFillRef.current,
            { scaleX: 0.04 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: scopeEl,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.2,
                onUpdate: (self) => {
                  const pct = Math.round(self.progress * 100);
                  if (scrollPctRef.current) {
                    scrollPctRef.current.textContent = pct <= 2 ? 'top' : `depth ${pct}%`;
                  }
                  if (chapterTagRef.current) {
                    const chIdx = Math.min(
                      OVERVIEW_CHAPTER_TAGS.length - 1,
                      Math.floor(self.progress * OVERVIEW_CHAPTER_TAGS.length),
                    );
                    chapterTagRef.current.textContent =
                      OVERVIEW_CHAPTER_TAGS[chIdx] ?? OVERVIEW_CHAPTER_TAGS[0] ?? '';
                  }
                },
              },
            },
          );
        }

        // 2. Hero 3D Globe Scroll Rotation + Packet Drift + Telemetry HUD Parallax
        ScrollTrigger.create({
          trigger: '.enlighten-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.35,
          onUpdate: (self) => {
            heroScrollRef.current = self.progress;
          },
        });

        gsap.to('.enlighten-packets-left', {
          x: -44,
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: '.enlighten-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
          },
        });

        gsap.to('.enlighten-packets-right', {
          x: 44,
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: '.enlighten-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
          },
        });

        const huds = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-hero-hud]'));
        huds.forEach((hud, idx) => {
          gsap.to(hud, {
            y: -28 - idx * 14,
            ease: 'none',
            scrollTrigger: {
              trigger: '.enlighten-hero',
              start: 'top 25%',
              end: 'bottom top',
              scrub: 0.4,
            },
          });
        });

        // 3. Scroll-Illuminated Manifesto Statement + Fluted Spectral Horizon Rise
        const manifestoLines = Array.from(
          scopeEl.querySelectorAll<HTMLElement>('[data-manifesto-line]'),
        );
        if (manifestoLines.length > 0) {
          gsap.fromTo(
            manifestoLines,
            { opacity: 0.38, y: 10 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.16,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '.enlighten-manifesto-block',
                start: 'top 85%',
                end: 'bottom 50%',
                scrub: 0.35,
              },
            },
          );
        }

        const spectralCols = Array.from(
          scopeEl.querySelectorAll<HTMLElement>('.enlighten-spectral-col'),
        );
        if (spectralCols.length > 0 && spectralHorizonRef.current) {
          gsap.from(spectralCols, {
            scaleY: 0.14,
            duration: 0.8,
            stagger: { each: 0.014, from: 'center' },
            ease: 'power3.out',
            scrollTrigger: {
              trigger: spectralHorizonRef.current,
              start: 'top 90%',
              once: true,
            },
          });
        }

        // 4. Progressive Batch Choreography across all Overview Decks
        const decks = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-overview-deck]'));
        if (decks.length > 0) {
          ScrollTrigger.batch(decks, {
            start: 'top 92%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 28,
                scale: 0.99,
                duration: 0.66,
                stagger: 0.09,
                ease: 'power3.out',
                clearProps: 'transform',
              });
            },
          });
        }

        // 5. Sticky 4-Tab Capability Rail Auto-Tracking on Scroll
        const capPanels = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-cap-panel]'));
        capPanels.forEach((panel, idx) => {
          ScrollTrigger.create({
            trigger: panel,
            start: 'top 56%',
            end: 'bottom 44%',
            onEnter: () => setActiveCapIdx(idx),
            onEnterBack: () => setActiveCapIdx(idx),
          });
        });

        // 6. Scrubbed Pipeline Beam across Act V Engineering Stack
        if (beamRef.current) {
          gsap.fromTo(
            beamRef.current,
            { scaleX: 0.15 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.enlighten-stack-section',
                start: 'top 76%',
                end: 'bottom 56%',
                scrub: 0.4,
                onUpdate: (self) => {
                  const nextIdx = Math.min(
                    ENGINEERING_STACK.length - 1,
                    Math.floor(self.progress * ENGINEERING_STACK.length),
                  );
                  setActiveStageIdx((prev) => (prev === nextIdx ? prev : nextIdx));
                },
              },
            },
          );
        }

        // 7. Fine-Pointer 3D Perspective Card Tilt & Magnetic Buttons
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const cleanups: Array<() => void> = [];

          const cells = Array.from(scopeEl.querySelectorAll<HTMLElement>('.portal-matrix-cell'));
          for (const cell of cells) {
            gsap.set(cell, { transformPerspective: 960 });
            const rxTo = gsap.quickTo(cell, 'rotationX', { duration: 0.42, ease: 'power3.out' });
            const ryTo = gsap.quickTo(cell, 'rotationY', { duration: 0.42, ease: 'power3.out' });
            const onCellMove = (ev: MouseEvent): void => {
              const r = cell.getBoundingClientRect();
              if (r.width <= 0 || r.height <= 0) return;
              const nx = (ev.clientX - r.left) / r.width - 0.5;
              const ny = (ev.clientY - r.top) / r.height - 0.5;
              rxTo(-ny * 4.6);
              ryTo(nx * 4.6);
            };
            const onCellLeave = (): void => {
              rxTo(0);
              ryTo(0);
            };
            cell.addEventListener('mousemove', onCellMove);
            cell.addEventListener('mouseleave', onCellLeave);
            cleanups.push(() => {
              cell.removeEventListener('mousemove', onCellMove);
              cell.removeEventListener('mouseleave', onCellLeave);
            });
          }

          const magBtns = Array.from(
            scopeEl.querySelectorAll<HTMLButtonElement>(
              '.portal-matrix-cta, .overview-magnetic-btn',
            ),
          );
          for (const btn of magBtns) {
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.55, ease: 'elastic.out(1, 0.45)' });
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.55, ease: 'elastic.out(1, 0.45)' });
            const onBtnMove = (ev: MouseEvent): void => {
              const r = btn.getBoundingClientRect();
              const dx = (ev.clientX - (r.left + r.width / 2)) * 0.22;
              const dy = (ev.clientY - (r.top + r.height / 2)) * 0.26;
              xTo(dx);
              yTo(dy);
            };
            const onBtnLeave = (): void => {
              xTo(0);
              yTo(0);
            };
            btn.addEventListener('mousemove', onBtnMove);
            btn.addEventListener('mouseleave', onBtnLeave);
            cleanups.push(() => {
              btn.removeEventListener('mousemove', onBtnMove);
              btn.removeEventListener('mouseleave', onBtnLeave);
            });
          }

          return () => {
            for (const fn of cleanups) fn();
          };
        }
        return undefined;
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  // Delegated Cursor Spotlight + Interactive Spectral Horizon Wave
  const lastSpotRef = useRef<HTMLElement | null>(null);
  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (cursorHudRef.current) {
      cursorHudRef.current.textContent = `vec(${Math.round(e.clientX)}, ${Math.round(e.clientY)})`;
    }
    const target = (e.target as HTMLElement | null)?.closest?.(
      '.bench-spotlight-surface',
    ) as HTMLElement | null;
    if (lastSpotRef.current && lastSpotRef.current !== target) {
      lastSpotRef.current.style.setProperty('--spot-opacity', '0');
    }
    if (target) {
      const r = target.getBoundingClientRect();
      target.style.setProperty('--spot-x', `${(e.clientX - r.left).toFixed(1)}px`);
      target.style.setProperty('--spot-y', `${(e.clientY - r.top).toFixed(1)}px`);
      target.style.setProperty('--spot-opacity', '1');
      lastSpotRef.current = target;
    }
  };

  const handleSpectralMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const el = spectralHorizonRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return;
    const normX = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const cols = el.querySelectorAll<HTMLElement>('.enlighten-spectral-col');
    const total = cols.length;
    cols.forEach((col, i) => {
      const base = SPECTRAL_COLUMNS[i] ?? 0.2;
      const dist = Math.abs(i / Math.max(1, total - 1) - normX);
      const boost = Math.exp(-dist * dist * 42) * 0.36;
      col.style.setProperty('--col-h', `${Math.min(1, base + boost).toFixed(3)}`);
    });
  };

  const handleSpectralLeave = (): void => {
    const el = spectralHorizonRef.current;
    if (!el) return;
    const cols = el.querySelectorAll<HTMLElement>('.enlighten-spectral-col');
    cols.forEach((col, i) => {
      col.style.setProperty('--col-h', `${(SPECTRAL_COLUMNS[i] ?? 0.2).toFixed(3)}`);
    });
  };

  const handlePointerLeave = (): void => {
    if (lastSpotRef.current) {
      lastSpotRef.current.style.setProperty('--spot-opacity', '0');
      lastSpotRef.current = null;
    }
  };

  const currentStage = ENGINEERING_STACK[activeStageIdx] ?? ENGINEERING_STACK[0];

  return (
    <div
      ref={rootRef}
      data-testid="page-landing"
      className="portal-landing enlighten-overview"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Sticky Scrubbed Telemetry & Cursor Rail (non-focusable) */}
      <div className="overview-scroll-rail" aria-hidden="true">
        <span ref={chapterTagRef}>ACT 01 // DOT-MATRIX GLOBE</span>
        <div className="bench-scroll-track">
          <div ref={scrollFillRef} className="bench-scroll-fill" />
        </div>
        <span ref={cursorHudRef}>vec(0, 0)</span>
        <span ref={scrollPctRef}>top</span>
      </div>

      {/* Act I: Centered Cinema Hero + Rising 3D GLSL Dot-Matrix Globe + Telemetry HUDs */}
      <section
        className="enlighten-hero bench-spotlight-surface"
        aria-labelledby="portal-welcome-heading"
      >
        <div className="enlighten-hero-header">
          <div className="enlighten-tag">SIH1672 // PASSIVE BOT DETECTION</div>
          <h2 id="portal-welcome-heading" className="enlighten-hero-h2">
            When verification is a puzzle, humans pay the tax.
          </h2>
          <p className="enlighten-hero-lead">
            Replace distorted text and image CAPTCHAs with sub-5 ms pointer and key-timing
            kinematics. Action-bound <code>X-Human-Token</code> enforcement with zero typed
            characters collected.
          </p>
          <div className="enlighten-hero-cue" aria-hidden="true">
            <span className="enlighten-cue-glyph">+</span>
            <span>Scroll to inspect live architecture</span>
          </div>
        </div>

        <OverviewDotSphereStage isDark={theme === 'dark'} scrollProgressRef={heroScrollRef} />
      </section>

      {/* Act II: Scroll-Illuminated Manifesto + Fluted Spectral Horizon + 3-Column Workflows */}
      <section className="enlighten-horizon-act" aria-labelledby="portal-services-heading">
        <div className="enlighten-manifesto-block">
          <p className="enlighten-manifesto-text">
            {MANIFESTO_SEGMENTS.map((seg, idx) => (
              <span key={idx} data-manifesto-line={idx} className="enlighten-manifesto-line">
                {seg}{' '}
              </span>
            ))}
          </p>
        </div>

        {/* 37-Column Stepped Fluted Vertical Spectral Horizon (Cursor-Reactive) */}
        <div
          ref={spectralHorizonRef}
          className="enlighten-spectral-horizon"
          aria-hidden="true"
          onPointerMove={handleSpectralMove}
          onPointerLeave={handleSpectralLeave}
        >
          {SPECTRAL_COLUMNS.map((h, idx) => (
            <span
              key={idx}
              className="enlighten-spectral-col"
              data-core={Math.abs(idx - 18) <= 4 ? 'true' : 'false'}
              style={{ '--col-h': `${h}` } as Record<string, string>}
            />
          ))}
        </div>

        {/* Flush 3-Column Hairline Protected Resident Workflows (Tab #8 = goto-login) */}
        <div className="enlighten-workflows-wrap" data-overview-deck="workflows">
          <div className="enlighten-workflows-head">
            <h3 id="portal-services-heading" className="enlighten-h3-compact">
              Protected resident workflows
            </h3>
            <span className="enlighten-mono-note">
              SELECT ANY ENDPOINT TO EXERCISE LIVE WIRE TELEMETRY
            </span>
          </div>

          <div className="portal-swiss-matrix enlighten-three-grid">
            {SERVICE_DIRECTORY.map((service) => (
              <article
                key={service.id}
                data-testid={service.testId}
                className="portal-matrix-cell bench-spotlight-surface"
              >
                <div>
                  <div className="enlighten-card-top">
                    <div className="enlighten-square-badge">
                      <FlowBadgeGlyph id={service.id} />
                    </div>
                    <span className="portal-matrix-route">{service.routeTag}</span>
                  </div>
                  <h4>{service.title}</h4>
                  <p className="portal-matrix-desc">{service.description}</p>
                </div>

                <button
                  type="button"
                  data-testid={`goto-${service.id}`}
                  onClick={() => onNavigate(service.id)}
                  className="portal-matrix-cta"
                >
                  <span>{service.actionLabel}</span>
                  <ChevronSvg />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Act III: Curtain-Framed BotGuard Engine Console & Trajectory Physics Lab */}
      <TrajectorySandboxDeck />

      {/* Act IV: Sticky 4-Tab Capability Rail + Split-Screen Interactive Suite */}
      <OverviewDefenceMatrixDeck
        onNavigate={onNavigate}
        isDark={theme === 'dark'}
        activeCapIdx={activeCapIdx}
        onSelectCapIdx={setActiveCapIdx}
      />

      {/* Act V: Asymmetric Full-Spectrum Engineering Stack + Scrubbed Pipeline */}
      <section
        className="enlighten-stack-section bench-spotlight-surface"
        data-overview-deck="stack"
        aria-labelledby="portal-pipeline-heading"
      >
        <div className="enlighten-stack-left">
          <span className="enlighten-tag">+ OUR ARCHITECTURE</span>
          <h3 id="portal-pipeline-heading" className="enlighten-h3-left">
            Full-spectrum engineering for resident portals.
          </h3>
          <p className="enlighten-sub-left">
            Every layer from browser ring-buffer sampling to cryptographic token verification runs
            within strict sub-5 ms and zero-PII boundaries.
          </p>

          <div className="portal-token-sim" aria-hidden="true">
            <div className="portal-token-sim-head">
              <span>VERIFICATION PIPELINE</span>
              <span>{currentStage?.num}</span>
            </div>
            <div className="portal-token-beam-track">
              <div ref={beamRef} className="portal-token-beam-fill" />
            </div>
            <div className="portal-token-kv">
              <span className="portal-token-k">active_phase</span>
              <span className="portal-token-v">{currentStage?.phaseLabel}</span>
              <span className="portal-token-k">telemetry_scope</span>
              <span className="portal-token-v">{currentStage?.tokenStatus}</span>
              <span className="portal-token-k">raw_trace_db</span>
              <span className="portal-token-v">disabled (zero PII)</span>
            </div>
          </div>
        </div>

        <ol className="enlighten-stack-list">
          {ENGINEERING_STACK.map((item, idx) => (
            <li key={item.num} className="enlighten-stack-row" data-active={activeStageIdx === idx}>
              <div className="enlighten-stack-num">{item.num}</div>
              <div className="enlighten-stack-copy">
                <h4>{item.title}</h4>
                <p>{item.detail}</p>
              </div>
              <div className="enlighten-stack-meta">{item.phaseLabel}</div>
            </li>
          ))}
        </ol>
      </section>

      {/* Act VI: 4-Column Numbered Session Profiles Grid (+ 001 to + 004) */}
      <section
        className="enlighten-domains-section"
        data-overview-deck="domains"
        aria-labelledby="overview-domains-heading"
      >
        <div className="enlighten-centered-head">
          <span className="enlighten-tag">+ TRAFFIC DOMAINS</span>
          <h3 id="overview-domains-heading" className="enlighten-h3">
            Custom-built for every session profile.
          </h3>
          <p className="enlighten-sub">
            Non-punitive accessibility for legitimate citizens paired with layered resistance
            against automated traffic.
          </p>
        </div>

        <div className="enlighten-four-grid">
          {TRAFFIC_PROFILES.map((prof) => (
            <article key={prof.idx} className="enlighten-domain-col bench-spotlight-surface">
              <div>
                <span className="enlighten-domain-idx">{prof.idx}</span>
                <h4>{prof.title}</h4>
                <p>{prof.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(prof.target)}
                className="enlighten-link-btn overview-magnetic-btn"
              >
                <ChevronSvg />
                <span>{prof.cta}</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Act VII: Command Telemetry Banner with Right-Side Rising Fluted Spectral Columns */}
      <section
        className="enlighten-command-banner bench-spotlight-surface"
        data-overview-deck="command"
        aria-labelledby="overview-command-heading"
      >
        <div className="enlighten-command-copy">
          <h3 id="overview-command-heading">Command live verification telemetry.</h3>
          <p>
            Explore real-time score histograms, the 1,080-particle 3D behavioural fusion manifold,
            draggable policy thresholds, and TTL retention purges inside the operational console.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="portal-button overview-magnetic-btn"
          >
            Inspect Live Security Console
          </button>
        </div>

        <div className="enlighten-command-stairs" aria-hidden="true">
          {FOOTER_STAIR_COLUMNS.map((h, idx) => (
            <span
              key={idx}
              className="enlighten-stair-col"
              style={{ height: `${Math.round(h * 100)}%`, opacity: 0.25 + h * 0.75 }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
