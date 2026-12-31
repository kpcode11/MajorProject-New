/**
 * Swash-Inspired Multimedia Bento, Horizontal Specimen Strip, Dual Comparison & FAQ
 * (`OverviewMultimediaDecks.tsx`).
 *
 * Implements Acts 5–7 from `Antigravity3.mp4` (`00:09.3`–`00:16.0`), adapted to SIH1672 BotGuard:
 *  - Act 5 (`"Guard the whole *frame*"` — 3 Tall Multimedia Bento Cards):
 *      1. Editorial Citizen Architectural Photography (`/overview/editorial-citizen.jpg`) with
 *         overlaid 7-frame micro-filmstrip sequence.
 *      2. Warm Cream `#FBF5E6` Card with cursor-jostling colorful signal pills + dark CLI terminal.
 *      3. Northern-Lights Silk Shader (`/overview/emerald-aurora.jpg`) with live `Silk / Halftone /
 *         High-Contrast` shader mode switcher.
 *  - Act 6 (`"Inspect it by taking one *apart*"` — Full-Width Horizontal Visual Specimen Gallery):
 *      7 visually distinct art & schematic cards that drift horizontally on scroll and launch routes.
 *  - Act 7 (`"Zero puzzles to *start*"` Dual Comparison Cards + `"Before you *ask*"` `+` Hairline FAQ).
 */
import { useState, type ReactNode } from 'react';
import type { PortalPageId } from '../pages/LandingPage.js';

const FLOATING_PILLS: ReadonlyArray<{
  text: string;
  bg: string;
  fg: string;
  rot: string;
}> = [
  { text: '120f spline', bg: '#69b4ff', fg: '#071526', rot: '-14deg' },
  { text: 'zero-pii', bg: '#31e98f', fg: '#051a10', rot: '11deg' },
  { text: '31f timing', bg: '#ff7068', fg: '#230706', rot: '22deg' },
  { text: 'onnx <5ms', bg: '#ffd426', fg: '#211902', rot: '-6deg' },
  { text: '13-rules', bg: '#d68bff', fg: '#1d0929', rot: '16deg' },
  { text: 'wcag-aa', bg: '#35e0a1', fg: '#051b12', rot: '-19deg' },
  { text: 'hmac-token', bg: '#ff9c38', fg: '#221103', rot: '8deg' },
];

const WATERFALL_ROWS = [
  'otp_request // 2.84 ms',
  'details_update // 3.11 ms',
  'centres_search // 2.42 ms',
  'nonce_issue // 0.64 ms',
  'mouse_onnx // 1.72 ms',
  'key_logreg // 0.48 ms',
  'rules_r01_r13 // 0.31 ms',
  'stepup_hold // 900 ms',
] as const;

const FAQ_ROWS: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: 'What is Passive BotGuard?',
    a: 'A zero-puzzle CAPTCHA replacement (SIH1672) that verifies real residents from derived pointer splines, key-class cadence, and 13 browser integrity checks before issuing an action-bound X-Human-Token.',
  },
  {
    q: 'How fast is the verification pass?',
    a: 'The combined 120-feature mouse LightGBM ONNX model, 31-feature keyboard Logistic Regression model, and 13 deterministic rules execute within a sub-5 ms server scoring budget.',
  },
  {
    q: 'Are typed characters or personal identifiers ever collected?',
    a: 'Never. Keyboard sampling records only coarse key-class dwell and flight intervals (such as character vs. control timing). Typed characters, key codes, and field values are ignored at the DOM boundary.',
  },
  {
    q: 'How do keyboard-only and screen-reader users verify?',
    a: 'Zero mouse movement never triggers an automatic block. Assistive and keyboard-only users clear via keystroke timing cadence or a single Spacebar/Enter verification hold with zero image or audio puzzles.',
  },
  {
    q: 'Can an automated script replay a captured X-Human-Token?',
    a: 'No. Every assessment consumes a single-use /v1/nonce and signs an HMAC-SHA256 token scoped to one target action with a short expiration window.',
  },
  {
    q: 'What can operators inspect in the Security Console?',
    a: 'Live risk-score histograms, a 1,080-particle 3D GLSL fusion manifold, draggable policy threshold simulators, per-session derived feature breakdowns, and TTL retention purges.',
  },
];

function RuleNineIconGrid(): ReactNode {
  return (
    <svg viewBox="0 0 180 180" className="sw-nine-icons-svg" fill="none" aria-hidden="true">
      {/* Row 1 */}
      <rect x="18" y="18" width="32" height="32" rx="6" stroke="currentColor" strokeWidth="3.5" />
      <path d="M74 46L90 18L106 46H74Z" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="146" cy="34" r="15" stroke="currentColor" strokeWidth="3.5" />
      {/* Row 2 */}
      <path
        d="M18 90H30L36 76L44 104L50 90"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="75" y="75" width="30" height="30" rx="15" stroke="currentColor" strokeWidth="3.5" />
      <path
        d="M132 90H160M148 78L160 90L148 102"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Row 3 */}
      <path d="M22 156V134M34 156V126M46 156V140" stroke="currentColor" strokeWidth="3.8" />
      <path
        d="M76 144C82 130 98 130 104 144C98 158 82 158 76 144Z"
        stroke="currentColor"
        strokeWidth="3.5"
      />
      <path
        d="M134 146L143 155L160 134"
        stroke="currentColor"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OverviewMultimediaDecks({
  onNavigate,
}: {
  onNavigate: (page: PortalPageId) => void;
}): ReactNode {
  const [shaderFilter, setShaderFilter] = useState<'silk' | 'halftone' | 'high-contrast'>('silk');
  const [verifyMode, setVerifyMode] = useState<'desktop' | 'keyboard'>('desktop');
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <>
      {/* Act 5: "Guard the whole *frame*" — 3 Tall Multimedia Bento Cards (`00:09.3`–`00:10.6`) */}
      <section
        aria-labelledby="sw-bento-heading"
        className="sw-multimedia-section"
        data-overview-deck="multimedia-bento"
      >
        <div className="sw-section-head">
          <h3 id="sw-bento-heading" className="sw-editorial-h3">
            Guard the whole
            <br />
            <em>frame</em>
          </h3>
          <p className="sw-section-lead">
            Citizen workflows, drop-in SDK primitives, and live decision topography run on one
            privacy-preserving architecture.
          </p>
        </div>

        <div className="sw-tall-bento-grid">
          {/* Card 1: Editorial Citizen Photography + 7-Frame Micro-Filmstrip */}
          <article className="sw-tall-item">
            <div className="sw-tall-visual sw-photo-card">
              <img
                src="/overview/editorial-citizen.jpg"
                alt="Architectural sunlit walkway representing frictionless citizen portal access"
                className="sw-cover-img"
                loading="lazy"
              />
              <div className="sw-filmstrip" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                  <span key={idx} className="sw-film-thumb" data-mid={idx === 3}>
                    <img src="/overview/editorial-citizen.jpg" alt="" loading="lazy" />
                  </span>
                ))}
              </div>
            </div>
            <p className="sw-tall-caption">
              <strong>Citizen Flows.</strong> Turn high-volume OTP, profile update, and centre
              lookup portals into puzzle-free experiences that clear real humans in the background.
            </p>
          </article>

          {/* Card 2: Cream Card with Tumbling Colorful Signal Pills + Dark CLI Terminal */}
          <article className="sw-tall-item">
            <div className="sw-tall-visual sw-cream-card">
              <div className="sw-pill-cloud" aria-hidden="true">
                {FLOATING_PILLS.map((p) => (
                  <span
                    key={p.text}
                    className="sw-tumble-pill"
                    style={
                      {
                        backgroundColor: p.bg,
                        color: p.fg,
                        '--pill-rot': p.rot,
                      } as Record<string, string>
                    }
                  >
                    {p.text}
                  </span>
                ))}
              </div>

              <div className="sw-cli-box" aria-hidden="true">
                <div className="sw-cli-top">zsh // botguard-sdk</div>
                <div className="sw-cli-body">
                  <div>botguard ~ % protect /portal-api/*</div>
                  <div className="sw-cli-ok">Verified X-Human-Token (2.9 ms)</div>
                </div>
              </div>

              <span className="sw-corner-tag is-dark">SDK + Signals</span>
            </div>
            <p className="sw-tall-caption">
              <strong>Drop-in SDK.</strong> A 16.22 KB gzipped React and TypeScript wrapper pairs
              bounded 10-second ring buffers with single-use nonces and tactile step-up holds.
            </p>
          </article>

          {/* Card 3: Northern-Lights Silk Shader + Interactive Filter Switcher */}
          <article className="sw-tall-item">
            <div className="sw-tall-visual sw-shader-card" data-filter={shaderFilter}>
              <img
                src="/overview/emerald-aurora.jpg"
                alt="Emerald northern lights decision manifold silk wave"
                className="sw-cover-img sw-aurora-img"
                loading="lazy"
              />
              <div className="sw-dither-overlay" aria-hidden="true" />
              <div
                className="sw-shader-pills"
                role="group"
                aria-label="Decision surface visual shader"
              >
                {(['silk', 'halftone', 'high-contrast'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className="sw-shader-mode-btn"
                    aria-pressed={shaderFilter === mode}
                    onClick={() => setShaderFilter(mode)}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
            <p className="sw-tall-caption">
              <strong>Decision Surfaces.</strong> Separate organic motor control from headless
              automation across 151 statistical moments without exposing raw risk scores to
              attackers.
            </p>
            <div className="sw-tip-line">
              <span className="sw-tip-badge">Tip</span>
              <span>Toggle Silk, Halftone, or High-Contrast above to inspect the surface.</span>
            </div>
          </article>
        </div>
      </section>

      {/* Act 6: "Inspect it by taking one *apart*" — Horizontal Visual Specimen Gallery (`00:12.0`) */}
      <section
        aria-labelledby="sw-gallery-heading"
        className="sw-gallery-section"
        data-overview-deck="specimen-gallery"
      >
        <div className="sw-section-head">
          <h3 id="sw-gallery-heading" className="sw-editorial-h3">
            Inspect it by taking one
            <br />
            <em>apart</em>
          </h3>
          <p className="sw-section-lead">
            Every resident workflow and operator view opens live with real wire telemetry intact.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="sw-text-link overview-magnetic-btn"
          >
            <span>Open Security Console</span>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3.5 8H12.5M8.75 4.25L12.5 8L8.75 11.75"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="sw-specimen-viewport">
          <div className="sw-specimen-track">
            {/* Specimen 1: Bold Orange Kinetic Poster */}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="sw-specimen-card sw-spec-orange"
            >
              <span className="sw-spec-big">SUB 5MS</span>
              <span className="sw-spec-sub">OTP Gate // Login</span>
            </button>

            {/* Specimen 2: Crisp White 3x3 Bold Line-Icon Rule Grid */}
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="sw-specimen-card sw-spec-white"
              aria-label="Inspect 13 deterministic integrity rules in Security Console"
            >
              <RuleNineIconGrid />
            </button>

            {/* Specimen 3: 3D Iridescent Emerald Glass Sculpture */}
            <button
              type="button"
              onClick={() => onNavigate('update-details')}
              className="sw-specimen-card sw-spec-img"
            >
              <img src="/overview/glass-sculpture.jpg" alt="" loading="lazy" />
              <span className="sw-spec-overlay-label">Zero-PII Ring</span>
            </button>

            {/* Specimen 4: Slanted Monospace Endpoint Waterfall */}
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="sw-specimen-card sw-spec-waterfall"
            >
              <div className="sw-waterfall-lines" aria-hidden="true">
                {WATERFALL_ROWS.map((row) => (
                  <div key={row}>{row}</div>
                ))}
              </div>
            </button>

            {/* Specimen 5: Halftone Kinetic Dot-Matrix Wave Poster */}
            <button
              type="button"
              onClick={() => onNavigate('centre-search')}
              className="sw-specimen-card sw-spec-img"
            >
              <img src="/overview/halftone-wave.jpg" alt="" loading="lazy" />
              <span className="sw-spec-overlay-label">151 Features</span>
            </button>

            {/* Specimen 6: Cream Terminal + Pills Miniature */}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="sw-specimen-card sw-spec-cream"
            >
              <div className="sw-mini-pill-row" aria-hidden="true">
                <span style={{ backgroundColor: '#69b4ff', color: '#071526' }}>spline</span>
                <span style={{ backgroundColor: '#ff7068', color: '#230706' }}>31f</span>
                <span style={{ backgroundColor: '#ffd426', color: '#211902' }}>hmac</span>
              </div>
              <div className="sw-mini-term" aria-hidden="true">
                X-Human-Token // OK
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Act 7A: Centered Dual Comparison Cards (`00:13.3` in video) */}
      <section
        aria-labelledby="sw-compare-heading"
        className="sw-dual-section"
        data-overview-deck="dual-cards"
      >
        <div className="sw-centered-head">
          <h3 id="sw-compare-heading" className="sw-editorial-h3">
            Zero puzzles to <em>start</em>
          </h3>
          <p className="sw-section-lead">
            No distorted letters, no traffic-light image grids, and no third-party tracking cookies.
          </p>
        </div>

        <div className="sw-dual-grid">
          {/* Left Subtle Obsidian Card */}
          <article className="sw-plan-card">
            <div>
              <div className="sw-plan-name">Resident Self-Service</div>
              <div className="sw-plan-hero-val">0 puzzles</div>
              <p className="sw-plan-desc">
                Invisible background verification across every protected citizen endpoint.
              </p>
              <ul className="sw-plan-bullets">
                <li>10-second bounded local ring buffer</li>
                <li>Zero typed characters or raw coordinates</li>
                <li>0.9s tactile or Spacebar step-up fallback</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="sw-btn-dark-pill overview-magnetic-btn"
            >
              Open Resident Login
            </button>
          </article>

          {/* Right Emerald-Bordered Featured Card */}
          <article className="sw-plan-card is-featured">
            <div>
              <div className="sw-plan-name">Operational Telemetry Bench</div>

              <div
                className="sw-mode-radios"
                role="group"
                aria-label="Preview verification modality profile"
              >
                <button
                  type="button"
                  className="sw-radio-box"
                  data-selected={verifyMode === 'desktop'}
                  aria-pressed={verifyMode === 'desktop'}
                  onClick={() => setVerifyMode('desktop')}
                >
                  <div>
                    <strong>Desktop Pointer + Key</strong>
                    <span className="sw-green-tag">Sub-5 ms</span>
                  </div>
                  <span className="sw-radio-val">151f</span>
                </button>

                <button
                  type="button"
                  className="sw-radio-box"
                  data-selected={verifyMode === 'keyboard'}
                  aria-pressed={verifyMode === 'keyboard'}
                  onClick={() => setVerifyMode('keyboard')}
                >
                  <div>
                    <strong>Keyboard-Only WCAG AA</strong>
                    <span className="sw-muted-sub">Non-punitive R09 policy</span>
                  </div>
                  <span className="sw-radio-val">31f</span>
                </button>
              </div>

              <ul className="sw-plan-bullets">
                <li>1,080-particle 3D GLSL fusion manifold</li>
                <li>Draggable What-If policy threshold simulator</li>
                <li>One-click TTL feature &amp; assessment retention purge</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="sw-btn-emerald-pill overview-magnetic-btn"
            >
              Inspect Security Console
            </button>
          </article>
        </div>
      </section>

      {/* Act 7B: "Before you *ask*" Minimalist `+` Hairline FAQ (`00:14.6` in video) */}
      <section aria-labelledby="sw-faq-heading" className="sw-faq-grid" data-overview-deck="sw-faq">
        <div>
          <h3 id="sw-faq-heading" className="sw-editorial-h3">
            Before you <em>ask</em>
          </h3>
        </div>

        <div className="sw-faq-rows">
          {FAQ_ROWS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="sw-faq-row" data-open={isOpen}>
                <button
                  type="button"
                  className="sw-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <span className="sw-faq-plus" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && <p className="sw-faq-answer">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
