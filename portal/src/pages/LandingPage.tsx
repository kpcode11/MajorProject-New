/**
 * Landing page for the Mock Resident Self-Service Portal (P7-02).
 *
 * Combines:
 *  1. Architectural Hero Frame with coordinate grid, engineering guarantees, and the
 *     interactive 3D Geodesic Gimbal + live 60fps pointer-velocity oscilloscope.
 *  2. Exposed Hairline Swiss 3-Column Service Matrix with bespoke schematic glyphs.
 *  3. Scrubbed GSAP + ScrollTrigger ("Anatomy of a Zero-Puzzle Request") scrollytelling deck
 *     that animates the token pipeline beam and highlights active stages on scroll.
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, useState, type ReactNode } from 'react';
import { KinematicPrismStage } from '../components/KinematicPrismStage.js';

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

export function LandingPage({ onNavigate, theme = 'light' }: LandingPageProps): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

  useGSAP(
    () => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (window.innerHeight <= 0) return;

        // Subtle one-shot Swiss matrix entrance on load
        gsap.from('.portal-matrix-cell', {
          y: 14,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
        });

        // Scrubbed ScrollTrigger beam + active stage tracking across the scrollytelling deck
        if (beamRef.current) {
          gsap.fromTo(
            beamRef.current,
            { scaleX: 0.15 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.portal-scrolly',
                start: 'top 76%',
                end: 'bottom 58%',
                scrub: 0.4,
                onUpdate: (self) => {
                  const nextIdx = self.progress < 0.36 ? 0 : self.progress < 0.72 ? 1 : 2;
                  setActiveStageIdx((prev) => (prev === nextIdx ? prev : nextIdx));
                },
              },
            },
          );
        }
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  const currentStage = SCROLL_STAGES[activeStageIdx] ?? SCROLL_STAGES[0];

  return (
    <div ref={rootRef} data-testid="page-landing" className="portal-landing">
      {/* 1. Architectural Hero Frame + Live Kinematic Stage */}
      <section className="portal-hero-frame" aria-labelledby="portal-welcome-heading">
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

      {/* 2. Exposed Hairline Swiss 3-Column Service Matrix */}
      <section className="portal-matrix-section" aria-labelledby="portal-services-heading">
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
            <article key={service.id} data-testid={service.testId} className="portal-matrix-cell">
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

      {/* 3. Scrubbed GSAP ScrollTrigger Verification Architecture Deck */}
      <section className="portal-scrolly" aria-labelledby="portal-pipeline-heading">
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
