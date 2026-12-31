/**
 * Overview tab (`LandingPage.tsx`) for the Mock Resident Self-Service Portal (P7-02).
 *
 * Inspired by the Typewave (`Antigravity2.mp4`) bold studio aesthetic & scroll choreography,
 * engineered 100% around SIH1672 Passive BotGuard:
 *  1. Centered Two-Tone Editorial Hero + Scroll-Expanding 3-Pane Studio Workspace framing the
 *     3,800-point 3D GLSL Dot-Matrix Verification Globe (`OverviewDotSphereStage`).
 *  2. Three Visual-Preview Protected Resident Workflow Cards (`card-login`/`goto-login` at Tab #8,
 *     `card-update-details`, `card-centre-search`), each topped with a vibrant color-framed UI
 *     miniature + 3D perspective card tilt + magnetic CTAs.
 *  3. Sticky 3-Card Overlapping Color-Blocked Stack (`[1]`, `[2]`, `[3]`) embedding our live
 *     Hooke's-Law Spring-Spline Lab, 5,184-vertex 3D GLSL Wavefield, and 4-Tier Vector Router
 *     (`OverviewStackingCardsDeck`).
 *  4. Scroll-Morphing Device Modality Frame, Wave-Choreographed 13-Rule Folder Tile Strip (`R01`–`R13`),
 *     Alternating Color-Framed SDK & Wire-Schema Export Windows, Ticket-Notched Decision Bands,
 *     Interactive Architecture Q&A Accordion, and Closing Studio Launch Card
 *     (`OverviewInteractiveShowcaseDecks`).
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { OverviewDotSphereStage } from '../components/OverviewDotSphereStage.js';
import { OverviewInteractiveShowcaseDecks } from '../components/OverviewInteractiveShowcaseDecks.js';
import { OverviewStackingCardsDeck } from '../components/OverviewStackingCardsDeck.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type PortalPageId = 'landing' | 'login' | 'update-details' | 'centre-search' | 'admin';

export interface LandingPageProps {
  onNavigate: (page: PortalPageId) => void;
  theme?: 'light' | 'dark';
}

const SERVICE_DIRECTORY: ReadonlyArray<{
  id: Exclude<PortalPageId, 'landing' | 'admin'>;
  testId: string;
  tone: 'jade' | 'sand' | 'ochre';
  title: string;
  actionLabel: string;
  description: string;
  routeTag: string;
  previewHead: string;
  previewLines: readonly [string, string, string];
}> = [
  {
    id: 'login',
    testId: 'card-login',
    tone: 'jade',
    title: 'Resident login',
    actionLabel: 'Open Resident login',
    description:
      'Submit a synthetic 12-digit identifier and dispatch a demo OTP protected against automated credential and SMS-flooding bots.',
    routeTag: 'POST /portal-api/otp/request',
    previewHead: 'OTP Gate // High Sensitivity',
    previewLines: ['id_length: 12 (0 chars sent)', 'X-Human-Token: verified', 'band: low // allow'],
  },
  {
    id: 'update-details',
    testId: 'card-update-details',
    tone: 'sand',
    title: 'Update details',
    actionLabel: 'Open Update details',
    description:
      'Exercise natural multi-field typing and pointer cadence across name, address, PIN code, and district without transmitting raw text.',
    routeTag: 'POST /portal-api/details/update',
    previewHead: 'Key-Class Timing // 31f',
    previewLines: ['dwell_mean: 88.6 ms', 'flight_std: 39.7 ms', 'typed_chars_logged: 0'],
  },
  {
    id: 'centre-search',
    testId: 'card-centre-search',
    tone: 'ochre',
    title: 'Centre search',
    actionLabel: 'Open Centre search',
    description:
      'Query synthetic citizen enrolment centres by PIN code or district with passive token verification against bulk scrapers.',
    routeTag: 'POST /portal-api/centres/search',
    previewHead: 'Scraper Guard // 13 Rules',
    previewLines: ['R02_WEBDRIVER: clear', 'R11_UNTRUSTED: clear', 'latency: 2.9 ms'],
  },
];

const OVERVIEW_CHAPTER_TAGS: ReadonlyArray<string> = [
  '01 // STUDIO GLOBE',
  '02 // RESIDENT FLOWS',
  '03 // STICKY PIPELINE',
  '04 // DEVICE PARITY',
  '05 // 13-RULE WAVE',
  '06 // SDK & WIRE',
  '07 // BANDS & Q&A',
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
  const scrollFillRef = useRef<HTMLDivElement>(null);
  const scrollPctRef = useRef<HTMLSpanElement>(null);
  const chapterTagRef = useRef<HTMLSpanElement>(null);
  const cursorHudRef = useRef<HTMLSpanElement>(null);
  const heroScrollRef = useRef<number>(0);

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

        // 1. Scrubbed Top Telemetry Progress Rail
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

        // 2. Scroll-Expanding Hero Studio Workspace (`scale: 0.91 -> 1.0` like Typewave 00:04-00:06)
        const heroShell = scopeEl.querySelector<HTMLElement>('.tw-hero-stage-shell');
        if (heroShell) {
          gsap.fromTo(
            heroShell,
            { scale: 0.92, y: 22 },
            {
              scale: 1,
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: heroShell,
                start: 'top 86%',
                end: 'top 28%',
                scrub: 0.35,
                onUpdate: (self) => {
                  heroScrollRef.current = self.progress;
                },
              },
            },
          );
        }

        // 3. Left-to-Right Scroll-Scrubbed Two-Tone Highlight Sweeps (`[data-highlight-reveal]`)
        const highlights = Array.from(
          scopeEl.querySelectorAll<HTMLElement>('[data-highlight-reveal]'),
        );
        for (const hl of highlights) {
          gsap.fromTo(
            hl,
            { opacity: 0.68 },
            {
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: hl,
                start: 'top 96%',
                end: 'top 72%',
                scrub: 0.25,
              },
            },
          );
        }

        // 4. Sticky Overlapping 3-Card Stack Depth Scaling (`[1]`, `[2]`, `[3]`)
        const stackCards = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-stack-card]'));
        stackCards.forEach((card, idx) => {
          const nextCard = stackCards[idx + 1];
          if (!nextCard) return;
          gsap.to(card, {
            scale: 0.962 - idx * 0.01,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 78%',
              end: 'top 22%',
              scrub: 0.3,
            },
          });
        });

        // 5. Scroll-Morphing Browser -> Portrait Device Frame (`width: 100% -> 62%` on desktop)
        if (window.matchMedia('(min-width: 961px)').matches) {
          const morphDevice = scopeEl.querySelector<HTMLElement>('.tw-morph-device');
          if (morphDevice) {
            gsap.fromTo(
              morphDevice,
              { width: '100%' },
              {
                width: '68%',
                ease: 'power1.inOut',
                scrollTrigger: {
                  trigger: '.tw-morph-section',
                  start: 'top 70%',
                  end: 'bottom 60%',
                  scrub: 0.4,
                },
              },
            );
          }
        }

        // 6. Sine-Wave 13-Rule Folder Tile Cascade into Alignment (`00:16` -> `00:17` in video)
        const ruleFolders = Array.from(scopeEl.querySelectorAll<HTMLElement>('.tw-rule-folder'));
        const ruleStrip = scopeEl.querySelector<HTMLElement>('.tw-rule-strip');
        if (ruleStrip && ruleFolders.length > 0) {
          gsap.from(ruleFolders, {
            y: (i: number) => Math.sin(i * 0.72) * 30 + 18,
            opacity: 0.35,
            duration: 0.75,
            stagger: 0.035,
            ease: 'back.out(1.35)',
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: ruleStrip,
              start: 'top 88%',
              once: true,
            },
          });
        }

        // 7. Progressive Section Batch Choreography
        const decks = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-overview-deck]'));
        if (decks.length > 0) {
          ScrollTrigger.batch(decks, {
            start: 'top 92%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 26,
                duration: 0.62,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform',
              });
            },
          });
        }

        // 8. Fine-Pointer 3D Perspective Card Tilt & Magnetic Buttons
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const cleanups: Array<() => void> = [];

          const cells = Array.from(scopeEl.querySelectorAll<HTMLElement>('.tw-workflow-card'));
          for (const cell of cells) {
            gsap.set(cell, { transformPerspective: 980 });
            const rxTo = gsap.quickTo(cell, 'rotationX', { duration: 0.42, ease: 'power3.out' });
            const ryTo = gsap.quickTo(cell, 'rotationY', { duration: 0.42, ease: 'power3.out' });
            const onCellMove = (ev: MouseEvent): void => {
              const r = cell.getBoundingClientRect();
              if (r.width <= 0 || r.height <= 0) return;
              const nx = (ev.clientX - r.left) / r.width - 0.5;
              const ny = (ev.clientY - r.top) / r.height - 0.5;
              rxTo(-ny * 4.5);
              ryTo(nx * 4.5);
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
              const dx = (ev.clientX - (r.left + r.width / 2)) * 0.2;
              const dy = (ev.clientY - (r.top + r.height / 2)) * 0.24;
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

  // Delegated Cursor Radial Spotlight & Vector Coordinate Tracker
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

  return (
    <div
      ref={rootRef}
      data-testid="page-landing"
      className="portal-landing tw-overview"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Sticky Scrubbed Telemetry Rail (non-focusable) */}
      <div className="overview-scroll-rail" aria-hidden="true">
        <span ref={chapterTagRef}>01 // STUDIO GLOBE</span>
        <div className="bench-scroll-track">
          <div ref={scrollFillRef} className="bench-scroll-fill" />
        </div>
        <span ref={cursorHudRef}>vec(0, 0)</span>
        <span ref={scrollPctRef}>top</span>
      </div>

      {/* 1. Centered Two-Tone Editorial Hero + Scroll-Expanding 3D Studio Workspace */}
      <section className="tw-hero-section" aria-labelledby="portal-welcome-heading">
        <div className="tw-hero-copy">
          <h2 id="portal-welcome-heading" className="tw-hero-h2">
            Verify real residents
            <br />
            without a single
            <br />
            <span className="tw-accent-text">visual puzzle.</span>
          </h2>
          <p className="tw-hero-sub">
            The passive behavioural guard that scores pointer splines, key-class cadence, and 13
            browser integrity checks in under 5 ms, then signs an action-bound{' '}
            <code>X-Human-Token</code> with zero typed characters collected.
          </p>
          <div className="tw-hero-pill-cue" aria-hidden="true">
            <span className="tw-cue-box">BG</span>
            <span>SIH1672 Passive Engine // Scroll to explore</span>
          </div>
        </div>

        <OverviewDotSphereStage isDark={theme === 'dark'} scrollProgressRef={heroScrollRef} />
      </section>

      {/* 2. Three Visual-Preview Resident Workflow Cards (`00:12`–`00:13` style; Tab #8 = goto-login) */}
      <section
        className="tw-workflows-section"
        data-overview-deck="workflows"
        aria-labelledby="portal-services-heading"
      >
        <div className="tw-editorial-head">
          <h3 id="portal-services-heading" className="tw-two-tone-h3">
            Protected resident workflows,
            <br />
            <span data-highlight-reveal>wired for zero friction.</span>
          </h3>
        </div>

        <div className="tw-workflow-grid">
          {SERVICE_DIRECTORY.map((service) => (
            <article
              key={service.id}
              data-testid={service.testId}
              className="tw-workflow-card bench-spotlight-surface"
            >
              <div>
                {/* Color-Blocked Mini UI Preview Frame (inspired by Typewave Frames/Styles/Variables) */}
                <div className="tw-card-preview-pad" data-tone={service.tone} aria-hidden="true">
                  <div className="tw-mini-ui-card">
                    <div className="tw-mini-ui-head">{service.previewHead}</div>
                    {service.previewLines.map((ln) => (
                      <div key={ln} className="tw-mini-ui-row">
                        {ln}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="tw-workflow-body">
                  <span className="portal-matrix-route">{service.routeTag}</span>
                  <h4>{service.title}</h4>
                  <p className="portal-matrix-desc">{service.description}</p>
                </div>
              </div>

              <div className="tw-workflow-foot">
                <button
                  type="button"
                  data-testid={`goto-${service.id}`}
                  onClick={() => onNavigate(service.id)}
                  className="portal-matrix-cta"
                >
                  <span>{service.actionLabel}</span>
                  <ChevronSvg />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Sticky 3-Card Overlapping Color-Blocked Stack (`[1]`, `[2]`, `[3]`) */}
      <OverviewStackingCardsDeck isDark={theme === 'dark'} />

      {/* 4–8. Morphing Device Stage, 13-Rule Wave Strip, SDK/Wire Exports, Bands, Q&A & Launch */}
      <OverviewInteractiveShowcaseDecks onNavigate={onNavigate} />
    </div>
  );
}
