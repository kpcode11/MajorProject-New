/**
 * Overview tab (`LandingPage.tsx`) for the Mock Resident Self-Service Portal (P7-02).
 *
 * Combines 7 scroll-choreographed interactive chapters:
 *  1. Sticky Scrubbed Telemetry & Cursor Rail + Architectural Hero Frame with the 3D Geodesic
 *     Gimbal and live 60fps pointer-velocity oscilloscope (`KinematicPrismStage`).
 *  2. Exposed Hairline Swiss 3-Column Service Matrix enhanced with cursor-tracked radial
 *     spotlights, 3D perspective card tilt physics (`gsap.quickTo`), and magnetic CTAs.
 *  3. Interactive Human vs. Bot Trajectory Physics & Spring-Spline Curvature Lab
 *     (`TrajectorySandboxDeck`).
 *  4. Real-Time 3D Custom GLSL Kinematic Wavefield & Decision Topography (`OverviewWaveShaderStage`
 *     — 5,184-vertex GPU cursor-ripple shader mesh + 1:1 pointer-capture drag-to-tilt).
 *  5. Interactive 4-Tier Adversarial & WCAG Vector Defence Topology (`OverviewDefenceMatrixDeck`).
 *  6. Scrubbed GSAP + ScrollTrigger ("Anatomy of a zero-puzzle request") sticky pipeline deck.
 *  7. Architectural Privacy & UX Comparison Matrix + live Security Console launchpad.
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { KinematicPrismStage } from '../components/KinematicPrismStage.js';
import { OverviewDefenceMatrixDeck } from '../components/OverviewDefenceMatrixDeck.js';
import { OverviewWaveShaderStage } from '../components/OverviewWaveShaderStage.js';
import { TrajectorySandboxDeck } from '../components/TrajectorySandboxDeck.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type PortalPageId = 'landing' | 'login' | 'update-details' | 'centre-search' | 'admin';

export interface LandingPageProps {
  onNavigate: (page: PortalPageId) => void;
  theme?: 'light' | 'dark';
}

function FlowGlyph({ id }: { id: 'login' | 'update-details' | 'centre-search' }): ReactNode {
  if (id === 'login') {
    return (
      <svg className="portal-matrix-glyph" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="3" y="7" width="30" height="22" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M8 18H13L15.5 12.5L19.5 23.5L22.5 16L25 18H28"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'update-details') {
    return (
      <svg className="portal-matrix-glyph" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="4" y="5" width="28" height="26" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <line x1="10" y1="13" x2="26" y2="13" stroke="currentColor" strokeWidth="1.5" />
        <line x1="10" y1="19" x2="22" y2="19" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg className="portal-matrix-glyph" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="16.5" cy="16.5" r="9.5" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="16.5"
        cy="16.5"
        r="4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="2 2"
      />
      <line
        x1="23.5"
        y1="23.5"
        x2="31"
        y2="31"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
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

const SCROLL_STAGES: ReadonlyArray<{
  num: string;
  phaseLabel: string;
  tokenStatus: string;
  title: string;
  detail: string;
}> = [
  {
    num: 'Stage 01',
    phaseLabel: 'ring_buffer: sampling',
    tokenStatus: 'collecting kinematics',
    title: 'Bounded in-memory kinematic sampling',
    detail:
      'While a resident reads and fills a form normally, the browser SDK samples pointer curvature, acceleration/jerk profiles, and coarse key-class flight/dwell intervals in a 10-second ring buffer. Typed characters and field values are ignored at the DOM boundary.',
  },
  {
    num: 'Stage 02',
    phaseLabel: 'onnx_fusion: < 5.0 ms',
    tokenStatus: 'band: low |allow',
    title: 'Sub-5 ms local ONNX + 13-rule fusion',
    detail:
      'On submit, derived statistical features and a single-use cryptographic nonce are scored by LightGBM mouse, Logistic Regression keyboard, and 13 deterministic WebDriver/integrity checks to classify low, medium, or high risk.',
  },
  {
    num: 'Stage 03',
    phaseLabel: 'x_human_token: signed',
    tokenStatus: 'HMAC-SHA256 verified',
    title: 'Frictionless token or accessible step-up',
    detail:
      'Verified sessions receive a short-lived action-bound X-Human-Token immediately. Ambiguous or keyboard-only sessions complete a 0.9s tactile press-and-hold or single-key verification check with zero visual puzzles.',
  },
];

const OVERVIEW_CHAPTER_TAGS: ReadonlyArray<string> = [
  'CH 01 // HERO GIMBAL',
  'CH 02 // WORKFLOW MATRIX',
  'CH 03 // SPLINE PHYSICS',
  'CH 04 // 3D GLSL FIELD',
  'CH 05 // DEFENCE VECTORS',
  'CH 06 // PRIVACY LEDGER',
  'CH 07 // TOKEN ANATOMY',
];

export function LandingPage({ onNavigate, theme = 'light' }: LandingPageProps): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const scrollFillRef = useRef<HTMLDivElement>(null);
  const scrollPctRef = useRef<HTMLSpanElement>(null);
  const chapterTagRef = useRef<HTMLSpanElement>(null);
  const cursorHudRef = useRef<HTMLSpanElement>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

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

        // 1. Scrubbed Overview Scroll Depth Beam + Live Chapter Telemetry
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

        // 2. Hero Entrance + Swiss Matrix Stagger
        gsap.from('.portal-hero-specs > div', {
          y: 12,
          duration: 0.5,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        gsap.from('.portal-matrix-cell', {
          y: 18,
          duration: 0.58,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // 3. Progressive Multi-Chapter Scroll Choreography (`ScrollTrigger.batch`)
        const decks = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-overview-deck]'));
        if (decks.length > 0) {
          ScrollTrigger.batch(decks, {
            start: 'top 94%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 28,
                scale: 0.988,
                duration: 0.68,
                stagger: 0.09,
                ease: 'power3.out',
                clearProps: 'transform',
              });
            },
          });
        }

        // 4. Staggered Vector Layer & Comparison Row Reveals on Scroll
        const defenceLayers = Array.from(
          scopeEl.querySelectorAll<SVGGElement>('[data-defence-layer]'),
        );
        const defenceSvg = scopeEl.querySelector('.overview-defence-svg');
        if (defenceSvg && defenceLayers.length > 0) {
          gsap.from(defenceLayers, {
            x: -16,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: defenceSvg,
              start: 'top 92%',
              once: true,
            },
          });
        }

        const compareRows = Array.from(
          scopeEl.querySelectorAll<HTMLTableRowElement>('.overview-compare-table tbody tr'),
        );
        const compareTable = scopeEl.querySelector('.overview-compare-table');
        if (compareTable && compareRows.length > 0) {
          gsap.from(compareRows, {
            y: 14,
            duration: 0.5,
            stagger: 0.07,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: compareTable,
              start: 'top 94%',
              once: true,
            },
          });
        }

        // 5. Scrubbed ScrollTrigger Beam + Active Stage Tracking across Scrollytelling Deck
        if (beamRef.current) {
          gsap.fromTo(
            beamRef.current,
            { scaleX: 0.15 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.portal-scrolly',
                start: 'top 78%',
                end: 'bottom 56%',
                scrub: 0.4,
                onUpdate: (self) => {
                  const nextIdx = self.progress < 0.36 ? 0 : self.progress < 0.72 ? 1 : 2;
                  setActiveStageIdx((prev) => (prev === nextIdx ? prev : nextIdx));
                },
              },
            },
          );
        }

        // 6. Fine-Pointer 3D Card Tilt & Magnetic CTA Physics (`gsap.quickTo`)
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const cleanups: Array<() => void> = [];

          // 3D Perspective Tilt on the 3 Swiss Workflow Cells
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
              rxTo(-ny * 5.2);
              ryTo(nx * 5.2);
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

          // Magnetic Elastic Settle on Workflow & Overview Action Buttons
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

  // Delegated Zero-Reflow Cursor Spotlight & Coordinate Tracker across all Overview decks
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

  const handlePointerLeave = (): void => {
    if (lastSpotRef.current) {
      lastSpotRef.current.style.setProperty('--spot-opacity', '0');
      lastSpotRef.current = null;
    }
  };

  const currentStage = SCROLL_STAGES[activeStageIdx] ?? SCROLL_STAGES[0];

  return (
    <div
      ref={rootRef}
      data-testid="page-landing"
      className="portal-landing"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Non-focusable Sticky Scrubbed Scroll & Cursor Telemetry Bar */}
      <div className="overview-scroll-rail" aria-hidden="true">
        <span ref={chapterTagRef}>CH 01 // HERO GIMBAL</span>
        <div className="bench-scroll-track">
          <div ref={scrollFillRef} className="bench-scroll-fill" />
        </div>
        <span ref={cursorHudRef}>vec(0, 0)</span>
        <span ref={scrollPctRef}>top</span>
      </div>

      {/* Chapter 01: Architectural Hero Frame + Live 3D Geodesic Gimbal Stage */}
      <section
        className="portal-hero-frame bench-spotlight-surface"
        aria-labelledby="portal-welcome-heading"
      >
        <div className="portal-hero-copy">
          <div className="portal-hero-tag">
            <span>SIH1672 // PASSIVE BOT DETECTION</span>
          </div>
          <h2 id="portal-welcome-heading">Resident services, without the puzzle.</h2>
          <p className="portal-hero-lead">
            Passive behavioural verification replaces distorted text and image CAPTCHAs with
            privacy-preserving pointer and timing kinematics. Every protected action obtains a
            short-lived <code>X-Human-Token</code> before calling <code>/portal-api/*</code>.
          </p>

          <div className="portal-hero-specs">
            <div>
              <div className="portal-hero-spec-val">&lt; 5 ms</div>
              <div className="portal-hero-spec-label">ONNX + 13-rule scoring budget</div>
            </div>
            <div>
              <div className="portal-hero-spec-val">0 chars</div>
              <div className="portal-hero-spec-label">Typed characters or PII collected</div>
            </div>
            <div>
              <div className="portal-hero-spec-val">WCAG AA</div>
              <div className="portal-hero-spec-label">Full keyboard-only verification path</div>
            </div>
          </div>
        </div>

        <KinematicPrismStage isDark={theme === 'dark'} />
      </section>

      {/* Chapter 02: Exposed Hairline Swiss 3-Column Service Matrix (Tab #8 lands on goto-login) */}
      <section
        className="portal-matrix-section"
        data-overview-deck="workflows"
        aria-labelledby="portal-services-heading"
      >
        <div className="portal-section-bar">
          <div>
            <h3 id="portal-services-heading" className="portal-section-title">
              Protected resident workflows
            </h3>
            <p className="portal-section-subtitle">
              Choose any self-service endpoint below to exercise live passive verification and
              inspect the wire payload.
            </p>
          </div>
        </div>

        <div className="portal-swiss-matrix">
          {SERVICE_DIRECTORY.map((service) => (
            <article
              key={service.id}
              data-testid={service.testId}
              className="portal-matrix-cell bench-spotlight-surface"
            >
              <div>
                <div className="portal-matrix-meta">
                  <span className="portal-matrix-index">{service.indexLabel}</span>
                  <span className="portal-matrix-route">{service.routeTag}</span>
                </div>
                <FlowGlyph id={service.id} />
                <h3>{service.title}</h3>
                <p className="portal-matrix-desc">{service.description}</p>
              </div>

              <button
                type="button"
                data-testid={`goto-${service.id}`}
                onClick={() => onNavigate(service.id)}
                className="portal-matrix-cta"
              >
                <span>{service.actionLabel}</span>
                <svg
                  className="portal-cta-chevron"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Chapter 03: Interactive Human vs. Bot Trajectory Physics & Spline Curvature Lab */}
      <TrajectorySandboxDeck />

      {/* Chapter 04: Real-Time 3D Custom GLSL Kinematic Wavefield & Decision Topography */}
      <OverviewWaveShaderStage isDark={theme === 'dark'} />

      {/* Chapter 05 & Chapter 07: Multi-Layer Vector Defence Topology + Comparison Matrix */}
      <OverviewDefenceMatrixDeck onNavigate={onNavigate} />

      {/* Chapter 06: Scrubbed GSAP ScrollTrigger Verification Architecture Deck */}
      <section
        className="portal-scrolly bench-spotlight-surface"
        data-overview-deck="scrolly"
        aria-labelledby="portal-pipeline-heading"
      >
        <div className="portal-scrolly-sticky">
          <div>
            <h3 id="portal-pipeline-heading" className="portal-section-title">
              Anatomy of a zero-puzzle request
            </h3>
            <p className="portal-section-subtitle">
              Scroll to trace how passive signals become an action-bound token without storing
              biometric identity or keystroke content.
            </p>
          </div>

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
              <span className="portal-token-k">verdict_gate</span>
              <span className="portal-token-v">{currentStage?.tokenStatus}</span>
              <span className="portal-token-k">raw_trace_db</span>
              <span className="portal-token-v">disabled (zero PII)</span>
            </div>
          </div>
        </div>

        <ol className="portal-scrolly-stages">
          {SCROLL_STAGES.map((item, idx) => (
            <li
              key={item.num}
              className="portal-scrolly-stage"
              data-active={activeStageIdx === idx}
            >
              <span className="portal-stage-num">{item.num}</span>
              <h4>{item.title}</h4>
              <p>{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
