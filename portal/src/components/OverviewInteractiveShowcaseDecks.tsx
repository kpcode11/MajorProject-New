/**
 * Typewave-Inspired Interactive Showcase Decks (`OverviewInteractiveShowcaseDecks.tsx`).
 *
 * Implements the 5 signature mid-to-lower page interactive scroll & gesture experiences
 * inspired by `Antigravity2.mp4`, adapted 100% to BotGuard (SIH1672):
 *  1. Scroll-Morphing Device Viewport & Input Modality Stage (`00:14`–`00:16` in video):
 *     Browser frame scrubs smoothly from wide Desktop (`100%`) into a centered Mobile/Keyboard
 *     portrait frame (`400px`) while displaying live Desktop / Keyboard / Step-Up scale metrics.
 *  2. Wave-Choreographed 13-Rule Integrity Tile Strip (`00:16`–`00:17` in video):
 *     13 colorful folder-tabbed rule tiles (`R01` to `R13`) that cascade in a sine wave on scroll,
 *     lift smoothly under cursor proximity, and inspect deterministic rule checks on selection.
 *  3. Alternating Color-Framed SDK & Wire-Schema Export Windows (`00:18`–`00:19` in video):
 *     Signal Jade framed TypeScript SDK snippet with live `Copy Snippet` action + Warm Ochre
 *     framed interactive Zero-PII Wire Schema viewer (`Mouse`, `Keyboard`, `Token Header`).
 *  4. Ticket-Notched Verification Bands Trio + "Every Guarantee Included" 8-Point Ledger (`00:20`–`00:21`).
 *  5. Interactive Architecture Q&A Accordion + Closing Studio Launch Card (`00:22`–`00:25`).
 */
import { useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { PortalPageId } from '../pages/LandingPage.js';

interface IntegrityRuleTile {
  code: string;
  shortTitle: string;
  tone: 'jade' | 'teal' | 'sand' | 'ochre' | 'chalk';
  trigger: string;
  actionImpact: string;
}

const INTEGRITY_RULES: ReadonlyArray<IntegrityRuleTile> = [
  {
    code: 'R01',
    shortTitle: 'Headless UA',
    tone: 'jade',
    trigger: 'Detects HeadlessChrome, PhantomJS, or automation tokens in navigator.userAgent.',
    actionImpact: 'Elevates deterministic rule score before ML fusion.',
  },
  {
    code: 'R02',
    shortTitle: 'WebDriver',
    tone: 'teal',
    trigger: 'Checks navigator.webdriver === true set by Selenium, Puppeteer, and Playwright.',
    actionImpact: 'Immediate high-weight automation penalty.',
  },
  {
    code: 'R03',
    shortTitle: 'Zero Plugins',
    tone: 'sand',
    trigger: 'Identifies stripped headless browser environments missing standard viewport APIs.',
    actionImpact: 'Combined with behavioural cadence before decision.',
  },
  {
    code: 'R04',
    shortTitle: 'Zero Viewport',
    tone: 'ochre',
    trigger: 'Catches off-screen or 0x0 synthetic browser windows executing scripted submits.',
    actionImpact: 'Blocks unrendered DOM form submission.',
  },
  {
    code: 'R05',
    shortTitle: 'Instant Submit',
    tone: 'chalk',
    trigger: 'Flags form submissions occurring faster than human reading and motor reaction time.',
    actionImpact: 'Routes to step-up hold or deny band.',
  },
  {
    code: 'R06',
    shortTitle: 'Linear Path',
    tone: 'jade',
    trigger: 'Detects machine-interpolated straight-line cursor travel with zero lateral variance.',
    actionImpact: 'Corroborates LightGBM straightness_mean feature.',
  },
  {
    code: 'R07',
    shortTitle: 'Constant dt',
    tone: 'teal',
    trigger: 'Identifies fixed synthetic timer intervals lacking organic OS polling jitter.',
    actionImpact: 'Flags scripted pointer event emitters.',
  },
  {
    code: 'R08',
    shortTitle: 'Teleport Click',
    tone: 'sand',
    trigger: 'Catches pointerdown on submit button with zero preceding approach trajectory.',
    actionImpact: 'Triggers challenge hold on desktop viewports.',
  },
  {
    code: 'R09',
    shortTitle: 'No Pointer',
    tone: 'ochre',
    trigger:
      'Notes zero mouse points on desktop while preserving full keyboard-only accessibility.',
    actionImpact: 'Never auto-denies; defers to keystroke cadence or single-key step-up.',
  },
  {
    code: 'R10',
    shortTitle: 'Zero Dwell',
    tone: 'chalk',
    trigger: 'Detects 0 ms synthetic mousedown-to-mouseup or keydown-to-keyup dispatch pairs.',
    actionImpact: 'Separates programmatic .click() calls from physical presses.',
  },
  {
    code: 'R11',
    shortTitle: 'Untrusted DOM',
    tone: 'jade',
    trigger: 'Verifies DOM Event.isTrusted flags across pointer and keyboard ring-buffer samples.',
    actionImpact: 'High-confidence synthetic dispatch indicator.',
  },
  {
    code: 'R12',
    shortTitle: 'Clock Skew',
    tone: 'teal',
    trigger: 'Checks monotonic performance.now() ordering against replayed or tampered timestamps.',
    actionImpact: 'Rejects forged telemetry envelopes.',
  },
  {
    code: 'R13',
    shortTitle: 'Nonce Replay',
    tone: 'ochre',
    trigger: 'Enforces single-use /v1/nonce consumption and strict action-scoped token binding.',
    actionImpact: 'HTTP 401 rejection on any replay attempt.',
  },
];

const SDK_SNIPPET = `import { BotGuardProvider, useBotGuard } from '@botguard/sdk/react';
import { portalChallengeHandler } from './challengeRenderer';

export function ProtectedOtpAction() {
  const { protectedFetch } = useBotGuard();

  async function requestDemoOtp(identifierLength: number) {
    // Passively attaches single-use X-Human-Token; 0 typed chars sent
    return protectedFetch('/portal-api/otp/request', {
      action: 'otp_request',
      method: 'POST',
      body: JSON.stringify({ action: 'otp_request', identifier_length: identifierLength }),
    });
  }
}`;

const WIRE_SCHEMAS: Readonly<Record<'mouse' | 'keyboard' | 'token', string>> = {
  mouse: `{
  "modality": "mouse_kinematics_120",
  "ring_buffer_window_s": 10.0,
  "raw_coordinates_persisted": false,
  "derived_sample": {
    "mouse:straightness_mean": 0.842,
    "mouse:speed_std_mean": 214.8,
    "mouse:curvature_mean_abs_mean": 0.034,
    "mouse:click_dwell_mean_mean": 92.4
  }
}`,
  keyboard: `{
  "modality": "keyboard_timing_31",
  "captured_fields": ["key_class", "dwell_ms", "flight_ms"],
  "prohibited_fields": ["key", "code", "charCode", "inputValue"],
  "typed_characters_collected": 0,
  "derived_sample": {
    "keyboard:dwell_mean": 88.6,
    "keyboard:flight_std": 39.7,
    "keyboard:rollover_ratio": 0.18
  }
}`,
  token: `POST /portal-api/otp/request HTTP/1.1
Host: 127.0.0.1:8000
Content-Type: application/json
X-Human-Token: bg1.otp_request.exp1735689.hmac_sha256_verified

{
  "action": "otp_request",
  "identifier_length": 12
}`,
};

const GUARANTEES_INCLUDED: ReadonlyArray<string> = [
  'Zero Typed Characters or Raw Coordinates Persisted',
  '120-Feature LightGBM Mouse + 31-Feature Key LogReg',
  '13 Deterministic Browser & Replay Integrity Rules',
  'Full WCAG 2.1 AA Keyboard & Screen-Reader Parity',
  'Tactile 0.8s to 1.5s Press-and-Hold Step-Up Dialog',
  'Single-Key Space / Enter Accessible Step-Up Path',
  'Single-Use Cryptographic Nonce + Action-Scoped HMAC',
  'Automated TTL Retention Purge & Live Audit Console',
];

const FAQ_ITEMS: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: 'What data does the browser SDK collect while a resident fills a form?',
    a: 'Only bounded 10-second kinematic timings: pointer velocity, acceleration, jerk, curvature moments, and coarse key-class intervals (such as letter vs. control timing). Raw typed characters, key identities, and form values are ignored at the DOM boundary.',
  },
  {
    q: 'How does BotGuard avoid blocking keyboard-only or assistive-technology users?',
    a: 'Zero mouse movement (R09) never triggers an automatic deny. Keyboard-only users clear directly through natural keystroke timing cadence or complete a single Spacebar/Enter verification hold with zero visual or audio puzzles.',
  },
  {
    q: 'Why use both 13 deterministic rules and ONNX machine-learning models?',
    a: 'Rules R01 to R13 catch cURL scripts, WebDriver flags, untrusted synthetic events, and nonce replays immediately, while the 120-feature mouse LightGBM and 31-feature keyboard Logistic Regression models catch parametric Bezier and jitter bots in under 5 ms.',
  },
  {
    q: 'Can an attacker solve once and replay the X-Human-Token across endpoints?',
    a: 'No. Every assessment consumes a single-use /v1/nonce and signs an HMAC-SHA256 token bound to the specific action (otp_request, details_update, or centre_search) with a short TTL.',
  },
  {
    q: 'Why does the resident portal only receive low, medium, or high bands?',
    a: 'Returning coarse risk bands and allow/challenge/deny decisions prevents adversaries from using the public endpoint as a fine-grained gradient oracle, while full score histograms remain gated inside the Security Console.',
  },
];

export function OverviewInteractiveShowcaseDecks({
  onNavigate,
}: {
  onNavigate: (page: PortalPageId) => void;
}): ReactNode {
  const [selectedRuleCode, setSelectedRuleCode] = useState<string>('R02');
  const [wireTab, setWireTab] = useState<'mouse' | 'keyboard' | 'token'>('mouse');
  const [copiedSdk, setCopiedSdk] = useState<boolean>(false);
  const [copiedWire, setCopiedWire] = useState<boolean>(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const activeRule = INTEGRITY_RULES.find((r) => r.code === selectedRuleCode) ?? INTEGRITY_RULES[1];

  const handleRuleWaveMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const strip = e.currentTarget;
    const rect = strip.getBoundingClientRect();
    if (rect.width <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const tiles = strip.querySelectorAll<HTMLElement>('.tw-rule-folder');
    const count = tiles.length;
    tiles.forEach((tile, idx) => {
      const center = (idx + 0.5) / Math.max(1, count);
      const dist = Math.abs(center - normX);
      const lift = Math.exp(-dist * dist * 46) * -16;
      tile.style.setProperty('--wave-y', `${lift.toFixed(1)}px`);
    });
  };

  const handleRuleWaveLeave = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const tiles = e.currentTarget.querySelectorAll<HTMLElement>('.tw-rule-folder');
    tiles.forEach((tile) => {
      tile.style.setProperty('--wave-y', '0px');
    });
  };

  const copyText = (text: string, which: 'sdk' | 'wire'): void => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      /* clipboard unavailable in headless test runner */
    }
    if (which === 'sdk') {
      setCopiedSdk(true);
      window.setTimeout(() => setCopiedSdk(false), 1600);
    } else {
      setCopiedWire(true);
      window.setTimeout(() => setCopiedWire(false), 1600);
    }
  };

  return (
    <>
      {/* 1. Scroll-Morphing Viewport & Input Modality Frame (`00:14`–`00:16` in video) */}
      <section
        aria-labelledby="tw-responsive-heading"
        className="tw-morph-section"
        data-overview-deck="morph"
      >
        <div className="tw-editorial-head">
          <h3 id="tw-responsive-heading" className="tw-two-tone-h3">
            Keyboard, touch, or mouse
            <br />
            <span data-highlight-reveal>is no longer an issue.</span>
          </h3>
        </div>

        <div className="tw-morph-layout">
          <p className="tw-morph-note">
            A behavioural policy that respects every citizen device. Desktop pointer trajectories,
            pure Tab/Enter keyboard navigation, and mobile viewports each route through calibrated
            non-punitive thresholds with zero image grids.
          </p>

          {/* Browser / Device Frame whose width scrubs smoothly on scroll via GSAP */}
          <div className="tw-morph-device-wrap">
            <div className="tw-morph-device">
              <div className="tw-morph-device-top" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="tw-morph-device-body">
                <div className="tw-morph-serif-title">
                  Full parity across
                  <br />
                  every input path
                </div>
                <p>
                  Verify desktop pointer splines, keyboard-only Tab/Enter flows, and tactile holds
                  without forcing visual or audio puzzles on any resident.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="tw-pill-white-btn overview-magnetic-btn"
                >
                  Test Keyboard &amp; Pointer Flow
                </button>
              </div>
            </div>
          </div>

          {/* Right Scale Specimen Ladder (matching Desktop 96px Ag / Tablet 72px Ag / Mobile 40px Ag) */}
          <div className="tw-scale-ladder" aria-label="Modality feature scales">
            <div className="tw-scale-rung">
              <div className="tw-scale-meta">
                <span>DESKTOP POINTER</span>
                <span>120 features</span>
              </div>
              <div className="tw-scale-specimen tw-spec-lg">Bg</div>
            </div>
            <div className="tw-scale-rung">
              <div className="tw-scale-meta">
                <span>KEYBOARD WCAG AA</span>
                <span>31 timings</span>
              </div>
              <div className="tw-scale-specimen tw-spec-md">Bg</div>
            </div>
            <div className="tw-scale-rung">
              <div className="tw-scale-meta">
                <span>TACTILE STEP-UP</span>
                <span>0.9s hold</span>
              </div>
              <div className="tw-scale-specimen tw-spec-sm">Bg</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Wave-Choreographed 13-Rule Folder Tile Strip (`00:16`–`00:17` in video) */}
      <section
        aria-labelledby="tw-rules-wave-heading"
        className="tw-wave-section"
        data-overview-deck="rules-wave"
      >
        <div className="tw-editorial-head">
          <h3 id="tw-rules-wave-heading" className="tw-two-tone-h3">
            Thirteen integrity checks
            <br />
            <span data-highlight-reveal>stop headless bots upfront.</span>
          </h3>
        </div>

        <div
          className="tw-rule-strip"
          role="group"
          aria-label="Deterministic browser integrity rules R01 to R13"
          onPointerMove={handleRuleWaveMove}
          onPointerLeave={handleRuleWaveLeave}
        >
          {INTEGRITY_RULES.map((rule) => {
            const isSelected = rule.code === activeRule?.code;
            return (
              <button
                key={rule.code}
                type="button"
                className="tw-rule-folder"
                data-tone={rule.tone}
                data-active={isSelected}
                aria-pressed={isSelected}
                onClick={() => setSelectedRuleCode(rule.code)}
              >
                <span className="tw-folder-tab" aria-hidden="true" />
                <span className="tw-folder-body">
                  <strong>{rule.code}</strong>
                </span>
                <span className="tw-folder-caption">{rule.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="tw-rule-inspector-bar">
          <div>
            <span className="enlighten-tag">
              {activeRule?.code} // {activeRule?.shortTitle}
            </span>
            <p className="tw-rule-trigger-copy">{activeRule?.trigger}</p>
          </div>
          <span className="tw-rule-impact">{activeRule?.actionImpact}</span>
        </div>
      </section>

      {/* 3. Alternating Color-Framed SDK & Wire-Schema Split Cards (`00:18`–`00:19` in video) */}
      <section
        aria-labelledby="tw-dev-heading"
        className="tw-dev-section"
        data-overview-deck="dev-bridge"
      >
        <div className="tw-editorial-head">
          <h3 id="tw-dev-heading" className="tw-two-tone-h3">
            Frontend UX and API defence
            <br />
            <span data-highlight-reveal>have never been this close.</span>
          </h3>
        </div>

        {/* Split Row A: Jade-Framed Code Window on Left + Copy on Right */}
        <div className="tw-dev-split">
          <div className="tw-color-pad" data-tone="jade">
            <div className="tw-code-modal">
              <div className="tw-code-modal-top">
                <span>React SDK Integration</span>
                <span>@botguard/sdk</span>
              </div>
              <pre className="tw-code-pre">
                <code>{SDK_SNIPPET}</code>
              </pre>
              <div className="tw-code-modal-foot">
                <button
                  type="button"
                  onClick={() => copyText(SDK_SNIPPET, 'sdk')}
                  className="tw-copy-btn"
                >
                  {copiedSdk ? 'Copied to Clipboard' : 'Copy TypeScript'}
                </button>
              </div>
            </div>
          </div>

          <div className="tw-dev-copy">
            <h4>Drop-in React &amp; Fetch Guard</h4>
            <p>
              Wrap any resident workflow in <code>BotGuardProvider</code> and call{' '}
              <code>protectedFetch</code>. Nonce handshakes, feature extraction, step-up holds, and{' '}
              <code>X-Human-Token</code> headers execute behind one typed call without touching
              application business logic.
            </p>
            <div className="tw-badge-row">
              <span className="bench-pill">ESM 16.22 KB gz</span>
              <span className="bench-pill">UMD 14.86 KB gz</span>
              <span className="bench-pill" data-tone="allow">
                TypeScript Strict
              </span>
            </div>
          </div>
        </div>

        {/* Split Row B: Copy on Left + Warm Ochre-Framed Wire Inspector Window on Right */}
        <div className="tw-dev-split is-reversed">
          <div className="tw-dev-copy">
            <div className="tw-heading-with-chip">
              <h4>Auditable Zero-PII Wire Contract</h4>
              <span className="tw-accent-chip">0 CHARS</span>
            </div>
            <p>
              Inspect every field transmitted during verification. Derived statistical moments
              replace raw trajectories, keystroke identities are stripped before sampling, and
              protected endpoints receive only an action-bound cryptographic token.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('update-details')}
              className="enlighten-link-btn overview-magnetic-btn"
            >
              <span>Inspect Live Wire Payload on Update Details</span>
            </button>
          </div>

          <div className="tw-color-pad" data-tone="ochre">
            <div className="tw-code-modal">
              <div className="tw-code-modal-top">
                <span>Wire Contract Inspector</span>
                <span>/v1/assess</span>
              </div>
              <pre className="tw-code-pre">
                <code>{WIRE_SCHEMAS[wireTab]}</code>
              </pre>
              <div className="tw-code-modal-foot tw-foot-between">
                <div className="tw-mini-tabs" role="group" aria-label="Wire payload view">
                  <button
                    type="button"
                    aria-pressed={wireTab === 'mouse'}
                    onClick={() => setWireTab('mouse')}
                    className="tw-mini-tab"
                  >
                    Mouse 120f
                  </button>
                  <button
                    type="button"
                    aria-pressed={wireTab === 'keyboard'}
                    onClick={() => setWireTab('keyboard')}
                    className="tw-mini-tab"
                  >
                    Key Timing 31f
                  </button>
                  <button
                    type="button"
                    aria-pressed={wireTab === 'token'}
                    onClick={() => setWireTab('token')}
                    className="tw-mini-tab"
                  >
                    HTTP Header
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(WIRE_SCHEMAS[wireTab], 'wire')}
                  className="tw-copy-btn"
                >
                  {copiedWire ? 'Copied Schema' : 'Copy JSON'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Ticket-Notched Decision Bands Trio + "Every Guarantee Included" (`00:20`–`00:21`) */}
      <section
        aria-labelledby="tw-bands-heading"
        className="tw-bands-section"
        data-overview-deck="bands"
      >
        <div className="tw-editorial-head">
          <h3 id="tw-bands-heading" className="tw-two-tone-h3">
            Three calibrated bands, <span data-highlight-reveal>zero puzzles.</span>
          </h3>
        </div>

        <div className="tw-ticket-grid">
          <article className="tw-ticket-card bench-spotlight-surface">
            <div>
              <div className="tw-ticket-title">Low Risk Band</div>
              <div className="tw-ticket-sub">Organic pointer &amp; typing kinematics</div>
              <span className="tw-ticket-meta">Frictionless background flow</span>
              <div className="tw-ticket-big">Allow</div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="tw-ticket-btn is-accent overview-magnetic-btn"
            >
              Try Resident Login
            </button>
          </article>

          <article className="tw-ticket-card bench-spotlight-surface">
            <div>
              <div className="tw-ticket-title">Medium Risk Band</div>
              <div className="tw-ticket-sub">Sparse trace or keyboard-only session</div>
              <span className="tw-ticket-meta">0.8s to 1.5s hold or Spacebar press</span>
              <div className="tw-ticket-big">Step-Up</div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('update-details')}
              className="tw-ticket-btn is-accent overview-magnetic-btn"
            >
              Try Multi-Field Update
            </button>
          </article>

          <article className="tw-ticket-card bench-spotlight-surface">
            <div>
              <div className="tw-ticket-title">High Risk Band</div>
              <div className="tw-ticket-sub">WebDriver, cURL replay, or synthetic bot</div>
              <span className="tw-ticket-meta">Blocked before reaching /portal-api/*</span>
              <div className="tw-ticket-big">Deny</div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="tw-ticket-btn is-neutral overview-magnetic-btn"
            >
              Audit in Console
            </button>
          </article>
        </div>

        <div className="tw-included-box bench-spotlight-surface">
          <h4>Every privacy &amp; accessibility guarantee included</h4>
          <ul className="tw-included-grid">
            {GUARANTEES_INCLUDED.map((item) => (
              <li key={item}>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.2 8.4L6.4 11.6L12.8 4.8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Interactive Questions & Answers Accordion (`00:22` in video) */}
      <section aria-labelledby="tw-faq-heading" className="tw-faq-section" data-overview-deck="faq">
        <div className="tw-faq-left">
          <h3 id="tw-faq-heading" className="tw-two-tone-h3">
            Questions
            <br />
            <span data-highlight-reveal>&amp; Answers</span>
          </h3>
          <span className="tw-faq-tag">SIH1672 // ARCHITECTURE BRIEF</span>
        </div>

        <div className="tw-faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="tw-faq-item" data-open={isOpen}>
                <button
                  type="button"
                  className="tw-faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <svg
                    className="tw-faq-chevron"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 6.25L8 10.25L12 6.25"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                {isOpen && <p className="tw-faq-a">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Closing Studio Launch Card (`00:24` in video) */}
      <section
        aria-labelledby="tw-launch-heading"
        className="tw-closing-card bench-spotlight-surface"
        data-overview-deck="closing"
      >
        <div className="tw-closing-mark" aria-hidden="true">
          BG
        </div>
        <h3 id="tw-launch-heading" className="tw-closing-h3">
          The <span data-highlight-reveal>zero-puzzle defence</span> for
          <br />
          every citizen endpoint
        </h3>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="tw-pill-white-btn overview-magnetic-btn"
        >
          Inspect Live Security Console
        </button>
      </section>
    </>
  );
}
