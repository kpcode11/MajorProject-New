/**
 * Landing page for the Mock Resident Self-Service Portal (P7-02).
 *
 * Designed in Option 1 ("Civic Ledger"):
 *  - Asymmetric editorial hero pairing Newsreader display typography and plain-language
 *    privacy guarantees with the lazy-loaded Kinematic Harmonic Prism stage.
 *  - One restrained GSAP + ScrollTrigger sequence (`useGSAP`) drawing the 3-stage passive
 *    verification trace rail on scroll (skipped cleanly under `prefers-reduced-motion: reduce`).
 *  - Structured Civic Service Directory ledger replacing generic floating SaaS cards.
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type ReactNode } from 'react';
import { KinematicPrismStage } from '../components/KinematicPrismStage.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type PortalPageId = 'landing' | 'login' | 'update-details' | 'centre-search' | 'admin';

export interface LandingPageProps {
  onNavigate: (page: PortalPageId) => void;
  theme?: 'light' | 'dark';
}

const SERVICE_DIRECTORY: ReadonlyArray<{
  id: Exclude<PortalPageId, 'landing' | 'admin'>;
  testId: string;
  title: string;
  actionLabel: string;
  description: string;
  endpointSummary: string;
}> = [
  {
    id: 'login',
    testId: 'card-login',
    title: 'Resident login',
    actionLabel: 'Open Resident login',
    description:
      'Enter a synthetic 12-digit identifier and request a one-time password protected against automated OTP flooding without visual puzzles.',
    endpointSummary: 'Protected flow: /portal-api/otp/request (high sensitivity)',
  },
  {
    id: 'update-details',
    testId: 'card-update-details',
    title: 'Update details',
    actionLabel: 'Open Update details',
    description:
      'Complete a multi-field synthetic demographic form (name, address, PIN code, district, language) while keeping all typed characters local to browser memory.',
    endpointSummary: 'Protected flow: /portal-api/details/update (high sensitivity)',
  },
  {
    id: 'centre-search',
    testId: 'card-centre-search',
    title: 'Centre search',
    actionLabel: 'Open Centre search',
    description:
      'Look up demonstration enrolment and update centres by PIN code or district name with passive protection against directory scraping bots.',
    endpointSummary: 'Protected flow: /portal-api/centres/search (medium sensitivity)',
  },
];

const PIPELINE_STAGES: ReadonlyArray<{
  step: string;
  title: string;
  detail: string;
}> = [
  {
    step: 'Stage 1 of 3',
    title: 'Passive kinematic sampling',
    detail:
      'The browser SDK measures pointer curvature, velocity profiles, and keystroke flight/dwell intervals in a bounded memory ring buffer.',
  },
  {
    step: 'Stage 2 of 3',
    title: 'Sub-5 ms local ONNX scoring',
    detail:
      'Derived biomechanical statistics and 13 browser-integrity checks produce a low, medium, or high risk band without storing raw traces.',
  },
  {
    step: 'Stage 3 of 3',
    title: 'Short-lived X-Human-Token',
    detail:
      'Routine human sessions proceed uninterrupted; ambiguous sessions see an accessible press-and-hold or single-key step-up check.',
  },
];

export function LandingPage({ onNavigate, theme = 'light' }: LandingPageProps): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (window.innerHeight <= 0) return;

        gsap.from('.portal-pipeline-fill', {
          scaleX: 0.08,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.portal-pipeline',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.from('.portal-pipeline-step', {
          y: 12,
          duration: 0.55,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.portal-pipeline',
            start: 'top 86%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} data-testid="page-landing" className="portal-landing">
      <section className="portal-hero-split" aria-labelledby="portal-welcome-heading">
        <div className="portal-hero-copy">
          <h2 id="portal-welcome-heading">Resident services, without the puzzle.</h2>
          <p className="portal-hero-lead">
            This local demonstration portal evaluates passive behavioural bot detection (SIH1672) as
            an accessible replacement for visual CAPTCHAs. Each protected request obtains a
            short-lived <code>X-Human-Token</code> from the passive BotGuard SDK before calling{' '}
            <code>/portal-api/*</code>.
          </p>
          <div className="portal-privacy-callout">
            <strong>Strict privacy boundary:</strong> Raw typed characters, key identities, and form
            field values are never collected by the telemetry SDK or persisted by the backend.
          </div>
        </div>

        <KinematicPrismStage isDark={theme === 'dark'} />
      </section>

      <section className="portal-directory" aria-labelledby="portal-services-heading">
        <div className="portal-section-header">
          <h3 id="portal-services-heading" className="portal-section-title">
            Self-service resident flows
          </h3>
          <p className="portal-section-subtitle">
            Select a protected workflow below to exercise live passive verification.
          </p>
        </div>

        <div className="portal-service-ledger">
          {SERVICE_DIRECTORY.map((service) => (
            <article key={service.id} data-testid={service.testId} className="portal-service-row">
              <div className="portal-service-heading">
                <h3>{service.title}</h3>
                <span className="portal-service-endpoint">{service.endpointSummary}</span>
              </div>
              <p className="portal-service-desc">{service.description}</p>
              <button
                type="button"
                data-testid={`goto-${service.id}`}
                onClick={() => onNavigate(service.id)}
                className="portal-service-cta"
              >
                {service.actionLabel}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="portal-pipeline" aria-labelledby="portal-pipeline-heading">
        <div className="portal-section-header">
          <h3 id="portal-pipeline-heading" className="portal-section-title">
            How passive verification works
          </h3>
          <p className="portal-section-subtitle">
            Continuous behavioural verification in three transparent steps.
          </p>
        </div>

        <div className="portal-pipeline-track" aria-hidden="true">
          <div className="portal-pipeline-fill" />
        </div>

        <ol className="portal-pipeline-steps">
          {PIPELINE_STAGES.map((item) => (
            <li key={item.step} className="portal-pipeline-step">
              <span className="portal-pipeline-index">{item.step}</span>
              <h4>{item.title}</h4>
              <p>{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
