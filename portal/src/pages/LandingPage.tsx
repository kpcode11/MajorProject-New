/**
 * Overview tab (`LandingPage.tsx`) for the Mock Resident Self-Service Portal (P7-02).
 *
 * Inspired by Swash (`Antigravity3.mp4`) kinetic editorial typography, 3D poster helix,
 * multimedia bento cards, and interactive ASCII monument, engineered for SIH1672 Passive BotGuard:
 *  - Act 1: 3D Helical Orbiting Poster Ribbon Hero + Signal Jade Bounding-Box Headline
 *    (`Proof that [flows]`, `OverviewHelixHeroStage`).
 *  - Act 2: Centered Scroll-Scrubbed Mixed Bold Sans + Italic Editorial Serif Manifesto.
 *  - Act 3: `"Protected *flows*, not puzzles"` — 3 Swash-Style Bento Workflow Cards (`card-login` /
 *    `goto-login` at Tab #8, `card-update-details`, `card-centre-search`) featuring a crisp white
 *    floating wire sheet, kinetic `dt / ms` vector glyphs, and a 3D rotating kinetic-typography
 *    sphere (`OverviewTypeSphereCanvas`).
 *  - Act 4: `"Every move leaves a *signature*"` — Full-Width Dot-Grid Signature Studio with Aurora
 *    Spring-Spline Stage, 5,184-Vertex 3D GLSL Wavefield, `PARAMETERS` inspector, and Dual-Track
 *    Interactive Timeline (`OverviewSignatureStudioDeck`).
 *  - Act 5–7: `"Guard the whole *frame*"` 3-Card Multimedia Bento (35mm Citizen Photography +
 *    Filmstrip, Tumbling Signal Pills + CLI, Northern-Lights Shader Switcher), `"Inspect it by
 *    taking one *apart*"` Scroll-Gliding Visual Specimen Strip, `"Zero puzzles to *start*"` Dual
 *    Cards, and `"Before you *ask*"` `+` Hairline FAQ (`OverviewMultimediaDecks`).
 *  - Act 8: Monumental Cursor-Reactive Emerald ASCII / Halftone `"BotGuard"` Matrix
 *    (`OverviewAsciiMonument`).
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { OverviewAsciiMonument } from '../components/OverviewAsciiMonument.js';
import { OverviewHelixHeroStage } from '../components/OverviewHelixHeroStage.js';
import { OverviewMultimediaDecks } from '../components/OverviewMultimediaDecks.js';
import { OverviewSignatureStudioDeck } from '../components/OverviewSignatureStudioDeck.js';
import { OverviewTypeSphereCanvas } from '../components/OverviewTypeSphereCanvas.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type PortalPageId = 'landing' | 'login' | 'update-details' | 'centre-search' | 'admin';

export interface LandingPageProps {
  onNavigate: (page: PortalPageId) => void;
  theme?: 'light' | 'dark';
}

const OVERVIEW_CHAPTER_TAGS: ReadonlyArray<string> = [
  '01 // 3D POSTER HELIX',
  '02 // MANIFESTO',
  '03 // PROTECTED FLOWS',
  '04 // SIGNATURE STUDIO',
  '05 // MULTIMEDIA FRAME',
  '06 // SPECIMEN GALLERY',
  '07 // ASCII MONUMENT',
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

        // 2. Hero 3D Helical Poster Ribbon Scroll Acceleration
        ScrollTrigger.create({
          trigger: '.sw-hero-theatre',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.35,
          onUpdate: (self) => {
            heroScrollRef.current = self.progress;
          },
        });

        // 3. Scroll-Illuminated Mixed Sans + Italic Serif Manifesto (`00:03.3` in video)
        const manifestoSpans = Array.from(
          scopeEl.querySelectorAll<HTMLElement>('[data-sw-manifesto]'),
        );
        if (manifestoSpans.length > 0) {
          gsap.fromTo(
            manifestoSpans,
            { opacity: 0.36 },
            {
              opacity: 1,
              stagger: 0.14,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '.sw-manifesto-section',
                start: 'top 86%',
                end: 'bottom 48%',
                scrub: 0.3,
              },
            },
          );
        }

        // 4. Horizontal Scroll-Linked Drift on the 6-Card Visual Specimen Strip (`00:12.0` in video)
        const specTrack = scopeEl.querySelector<HTMLElement>('.sw-specimen-track');
        if (specTrack && window.matchMedia('(min-width: 961px)').matches) {
          gsap.fromTo(
            specTrack,
            { x: 0 },
            {
              x: -140,
              ease: 'none',
              scrollTrigger: {
                trigger: '.sw-gallery-section',
                start: 'top 88%',
                end: 'bottom 20%',
                scrub: 0.45,
              },
            },
          );
        }

        // 5. Progressive Deck Reveal Choreography
        const decks = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-overview-deck]'));
        if (decks.length > 0) {
          ScrollTrigger.batch(decks, {
            start: 'top 92%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 26,
                duration: 0.64,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform',
              });
            },
          });
        }

        // 6. Fine-Pointer 3D Bento Card Tilt & Magnetic Buttons
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const cleanups: Array<() => void> = [];

          const cards = Array.from(scopeEl.querySelectorAll<HTMLElement>('.sw-flow-bento-card'));
          for (const card of cards) {
            gsap.set(card, { transformPerspective: 980 });
            const rxTo = gsap.quickTo(card, 'rotationX', { duration: 0.42, ease: 'power3.out' });
            const ryTo = gsap.quickTo(card, 'rotationY', { duration: 0.42, ease: 'power3.out' });
            const onMove = (ev: MouseEvent): void => {
              const r = card.getBoundingClientRect();
              if (r.width <= 0 || r.height <= 0) return;
              const nx = (ev.clientX - r.left) / r.width - 0.5;
              const ny = (ev.clientY - r.top) / r.height - 0.5;
              rxTo(-ny * 4.2);
              ryTo(nx * 4.2);
            };
            const onLeave = (): void => {
              rxTo(0);
              ryTo(0);
            };
            card.addEventListener('mousemove', onMove);
            card.addEventListener('mouseleave', onLeave);
            cleanups.push(() => {
              card.removeEventListener('mousemove', onMove);
              card.removeEventListener('mouseleave', onLeave);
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

  const isDark = theme === 'dark';

  return (
    <div
      ref={rootRef}
      data-testid="page-landing"
      className="portal-landing sw-overview"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Sticky Scrubbed Telemetry Rail (non-focusable) */}
      <div className="overview-scroll-rail" aria-hidden="true">
        <span ref={chapterTagRef}>01 // 3D POSTER HELIX</span>
        <div className="bench-scroll-track">
          <div ref={scrollFillRef} className="bench-scroll-fill" />
        </div>
        <span ref={cursorHudRef}>vec(0, 0)</span>
        <span ref={scrollPctRef}>top</span>
      </div>

      {/* Act 1: 3D Helical Orbiting Poster Ribbon Hero (`Proof that [flows]`) */}
      <OverviewHelixHeroStage scrollProgressRef={heroScrollRef} />

      {/* Act 2: Centered Scroll-Scrubbed Mixed Sans + Italic Serif Manifesto (`00:03.3`) */}
      <section className="sw-manifesto-section" aria-label="Passive verification manifesto">
        <p className="sw-manifesto-p">
          <span data-sw-manifesto>BotGuard ships physics, not puzzles. </span>
          <span data-sw-manifesto>Spline curvature, jerk moments, key-class cadence, </span>
          <span data-sw-manifesto>browser integrity checks: </span>
          <span data-sw-manifesto>
            every signal is <em>already passive</em>.{' '}
          </span>
          <span data-sw-manifesto>
            Fill a form naturally, sign one action-bound token, and verification is done.
          </span>
        </p>
      </section>

      {/* Act 3: "Protected *flows*, not puzzles" — 3 Swash Bento Workflow Cards (Tab #8 = goto-login) */}
      <section
        className="sw-flows-section"
        data-overview-deck="workflows"
        aria-labelledby="portal-services-heading"
      >
        <div className="sw-section-head">
          <h3 id="portal-services-heading" className="sw-editorial-h3">
            Protected <em>flows</em>,
            <br />
            not puzzles
          </h3>
        </div>

        <div className="sw-flows-bento">
          {/* Bento Card 1: Resident Login + Crisp White Floating Wire Sheet (`00:05.3` Left) */}
          <article data-testid="card-login" className="sw-flow-bento-card bench-spotlight-surface">
            <div className="sw-flow-card-top">
              <h4>
                Resident login. <span>OTP dispatch without SMS-flooding bots</span>
              </h4>
              <p>
                Submit a synthetic 12-digit identifier and attach a single-use{' '}
                <code>X-Human-Token</code> before calling <code>/portal-api/otp/request</code>.
              </p>
              <button
                type="button"
                data-testid="goto-login"
                onClick={() => onNavigate('login')}
                className="portal-matrix-cta"
              >
                <span>Open Resident login</span>
                <ChevronSvg />
              </button>
            </div>

            <div className="sw-white-sheet" aria-hidden="true">
              <div className="sw-sheet-head">
                <span className="sw-sheet-badge">BG</span>
                <strong>Wire Envelope // OTP</strong>
              </div>
              <div className="sw-sheet-summary">
                <strong>151 features</strong> // 120 mouse // 31 key // 0 chars
              </div>
              <div className="sw-sheet-label">TOKEN HEADER</div>
              <div className="sw-sheet-row">
                <span className="sw-sheet-glyph">+</span>
                <span>X-Human-Token // HMAC-SHA256</span>
              </div>
              <div className="sw-sheet-row">
                <span className="sw-sheet-glyph">+</span>
                <span>identifier_length: 12 (raw omitted)</span>
              </div>
            </div>
          </article>

          {/* Bento Card 2: Update Details + Kinetic Vector Glyphs (`00:05.3` Middle) */}
          <article
            data-testid="card-update-details"
            className="sw-flow-bento-card bench-spotlight-surface"
          >
            <div className="sw-flow-card-top">
              <h4>
                Update details. <span>Timing stays timing, never text</span>
              </h4>
              <p>
                Multi-field typing across name, address, PIN code, and district records flight and
                dwell cadence only at <code>/portal-api/details/update</code>.
              </p>
              <button
                type="button"
                data-testid="goto-update-details"
                onClick={() => onNavigate('update-details')}
                className="portal-matrix-cta"
              >
                <span>Open Update details</span>
                <ChevronSvg />
              </button>
            </div>

            <div className="sw-kinetic-glyphs" aria-hidden="true">
              <div className="sw-glyph-line">dt/ms</div>
              <div className="sw-glyph-line is-serif">0chr</div>
            </div>
          </article>

          {/* Bento Card 3: Centre Search + 3D Rotating Typography Globe (`00:05.3` Right) */}
          <article
            data-testid="card-centre-search"
            className="sw-flow-bento-card bench-spotlight-surface"
          >
            <div className="sw-flow-card-top">
              <h4>
                Centre search. <span>Stop bulk directory scrapers in 3D space</span>
              </h4>
              <p>
                Query synthetic enrolment centres by PIN code or district with sub-5 ms passive
                scoring on <code>/portal-api/centres/search</code>.
              </p>
              <button
                type="button"
                data-testid="goto-centre-search"
                onClick={() => onNavigate('centre-search')}
                className="portal-matrix-cta"
              >
                <span>Open Centre search</span>
                <ChevronSvg />
              </button>
            </div>

            <OverviewTypeSphereCanvas isDark={isDark} />
          </article>
        </div>
      </section>

      {/* Act 4: "Every move leaves a *signature*" — Full-Width Studio & Dual-Track Timeline */}
      <OverviewSignatureStudioDeck isDark={isDark} />

      {/* Acts 5–7: Multimedia Bento, Horizontal Visual Specimen Strip, Dual Cards & `+` FAQ */}
      <OverviewMultimediaDecks onNavigate={onNavigate} />

      {/* Act 8: Monumental Cursor-Reactive Emerald ASCII / Halftone "BotGuard" Matrix */}
      <OverviewAsciiMonument isDark={isDark} />
    </div>
  );
}
