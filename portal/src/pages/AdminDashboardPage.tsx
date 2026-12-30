/**
 * Operational Security Console (`AdminDashboardPage.tsx` — Phase 9 `P9-02`).
 *
 * Combines live operational telemetry with four rich interactive layers:
 *  1. Scroll & Page Motion: Sticky scrubbed telemetry depth bar + progressive GSAP
 *     `ScrollTrigger.batch` deck choreography + scroll-triggered SVG chart bar growth.
 *  2. UI & Gesture Physics: Cursor-tracked radial spotlight surfaces (`--spot-x` / `--spot-y`),
 *     magnetic button physics (`gsap.quickTo` elastic settle), and a 1:1 pointer-capture
 *     draggable Policy Threshold What-If Simulator.
 *  3. Real-Time 3D & Custom GLSL Shaders: 1,080-particle GPU Behavioural Fusion Manifold with
 *     cursor-repulsion vertex shader and live sliding GLSL Fresnel decision hyperplanes.
 *  4. Interactive Vectors: Multi-modality Signal Pipeline DAG with travelling vector pulses
 *     and a morphing 6-axis polar Biomechanical Signature Radar.
 */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  DEFAULT_ADMIN_API_KEY,
  fetchAdminAssessmentDetail,
  fetchAdminAssessments,
  fetchAdminFeedback,
  fetchAdminOverview,
  fetchAdminPrivacy,
  fetchAdminScores,
  fetchAdminSimResults,
  submitAdminFeedback,
  triggerAdminPrivacyPurge,
  type AdminAssessmentsListData,
  type AdminFeedbackData,
  type AdminOverviewData,
  type AdminPrivacyData,
  type AdminScoresData,
  type AdminSimResultsData,
  type AssessmentDetailData,
} from '../adminApi.js';
import { InteractiveVectorDeck } from '../dashboard/InteractiveVectorDeck.js';
import { PolicySimulatorDeck } from '../dashboard/PolicySimulatorDeck.js';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '../dashboard/RechartsCompat.js';
import { ThreatManifoldStage } from '../dashboard/ThreatManifoldStage.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface AdminDashboardPageProps {
  initialApiKey?: string;
  fetchImpl?: typeof fetch;
}

const FALLBACK_OVERVIEW: AdminOverviewData = {
  total_assessments: 0,
  requests_last_1m: 0,
  requests_per_minute: 0,
  window_minutes: 5,
  decisions: { allow: 0, challenge: 0, deny: 0 },
  decision_rates: { allow: 0, challenge: 0, deny: 0 },
  latency_ms: { mean: 0, p50: 0, p95: 0 },
  degraded_count: 0,
  protection_mode: 'passive',
  model_versions: {
    mouse: 'lightgbm-v1',
    keyboard: 'logistic_regression-v1',
    touch: null,
    fusion: 'v1',
  },
  auth_note:
    'Protected by static API key (X-Admin-Key / Bearer) for student project; production deployments require SSO/OIDC/OAuth2 with role-based access control (RBAC).',
};

const FALLBACK_SCORES: AdminScoresData = {
  total_scored: 0,
  action_filter: null,
  bins: Array.from({ length: 10 }, (_, idx) => ({
    bin_index: idx,
    bin_start: Number((idx * 0.1).toFixed(2)),
    bin_end: Number(((idx + 1) * 0.1).toFixed(2)),
    label: `${(idx * 0.1).toFixed(1)}–${((idx + 1) * 0.1).toFixed(1)}`,
    count: 0,
    allow: 0,
    challenge: 0,
    deny: 0,
  })),
  band_cutoffs: { low: 0.3, medium: 0.7 },
  thresholds: {
    low: { allow_below: 0.5, deny_at_or_above: 0.9 },
    medium: { allow_below: 0.3, deny_at_or_above: 0.8 },
    high: { allow_below: 0.15, deny_at_or_above: 0.7 },
  },
  actions: {
    otp_request: 'high',
    details_update: 'high',
    centre_search: 'medium',
    login: 'medium',
  },
};

function decisionTone(decision: string): 'allow' | 'challenge' | 'deny' {
  if (decision === 'allow') return 'allow';
  if (decision === 'challenge') return 'challenge';
  return 'deny';
}

export function AdminDashboardPage({
  initialApiKey = DEFAULT_ADMIN_API_KEY,
  fetchImpl = globalThis.fetch,
}: AdminDashboardPageProps = {}): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollFillRef = useRef<HTMLDivElement>(null);
  const scrollPctTextRef = useRef<HTMLSpanElement>(null);
  const cursorHudRef = useRef<HTMLSpanElement>(null);
  const refreshBtnRef = useRef<HTMLButtonElement>(null);
  const purgeBtnRef = useRef<HTMLButtonElement>(null);

  const [apiKey, setApiKey] = useState<string>(initialApiKey);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewData>(FALLBACK_OVERVIEW);
  const [scores, setScores] = useState<AdminScoresData>(FALLBACK_SCORES);
  const [selectedSensitivity, setSelectedSensitivity] = useState<'high' | 'medium' | 'low'>('high');
  const [whatIfCutoffs, setWhatIfCutoffs] = useState<{ allow: number; deny: number } | null>(null);

  const [activeAdminTab, setActiveAdminTab] = useState<
    'all' | 'kinematics' | 'analytics' | 'integration'
  >('all');
  const [assessments, setAssessments] = useState<AdminAssessmentsListData>({
    total: 0,
    limit: 25,
    offset: 0,
    items: [],
  });
  const [decisionFilter, setDecisionFilter] = useState<string>('');
  const [selectedDetail, setSelectedDetail] = useState<AssessmentDetailData | null>(null);
  const [feedbackData, setFeedbackData] = useState<AdminFeedbackData>({
    total: 0,
    fp_count: 0,
    fn_count: 0,
    training_policy: 'stored_only_never_auto_trained',
    note: 'Analyst feedback is stored for offline review only and never auto-used for training.',
    items: [],
  });
  const [simResults, setSimResults] = useState<AdminSimResultsData>({
    total_runs: 0,
    by_mode: {},
    tiers: [],
    disclaimer: 'No model, feature, or threshold was tuned on the Phase 7 simulator.',
  });
  const [privacyData, setPrivacyData] = useState<AdminPrivacyData>({
    retention_settings: {
      store_features_in_db: false,
      feature_ttl_seconds: 604800,
      feature_ttl_days: 7,
      assessment_ttl_seconds: 2592000,
      assessment_ttl_days: 30,
    },
    record_counts: {
      total_assessments: 0,
      assessments_with_features: 0,
      expired_feature_records: 0,
      expired_assessment_records: 0,
      total_challenges: 0,
      buffered_writes: 0,
    },
    last_purge: {
      last_purge_at: null,
      features_purged: 0,
      assessments_purged: 0,
    },
    guarantees: [
      'Raw mouse coordinates, keystroke timings, and touch traces are never persisted.',
      'Typed characters, key identities, and form field values are never collected.',
    ],
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [ov, sc, asList, fb, sim, priv] = await Promise.all([
        fetchAdminOverview(apiKey, fetchImpl),
        fetchAdminScores(apiKey, null, 10, fetchImpl),
        fetchAdminAssessments(
          apiKey,
          { decision: decisionFilter || undefined, limit: 25 },
          fetchImpl,
        ),
        fetchAdminFeedback(apiKey, null, fetchImpl),
        fetchAdminSimResults(apiKey, fetchImpl),
        fetchAdminPrivacy(apiKey, fetchImpl),
      ]);
      setOverview(ov);
      setScores(sc);
      setAssessments(asList);
      setFeedbackData(fb);
      setSimResults(sim);
      setPrivacyData(priv);

      const firstItem = asList.items[0];
      if (firstItem) {
        const targetId = selectedDetail?.id ?? firstItem.id;
        try {
          const detail = await fetchAdminAssessmentDetail(targetId, apiKey, fetchImpl);
          setSelectedDetail(detail);
        } catch {
          const fallbackDetail = await fetchAdminAssessmentDetail(firstItem.id, apiKey, fetchImpl);
          setSelectedDetail(fallbackDetail);
        }
      } else {
        setSelectedDetail(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [apiKey, decisionFilter, fetchImpl, selectedDetail?.id]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Reset What-If sandbox whenever the canonical policy dropdown switches
  useEffect(() => {
    setWhatIfCutoffs(null);
  }, [selectedSensitivity]);

  const handleSelectAssessment = async (id: string): Promise<void> => {
    try {
      const detail = await fetchAdminAssessmentDetail(id, apiKey, fetchImpl);
      setSelectedDetail(detail);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load assessment detail.');
    }
  };

  const handleMarkFeedback = async (
    assessmentId: string,
    feedback: 'fp' | 'fn' | null,
  ): Promise<void> => {
    try {
      await submitAdminFeedback(assessmentId, feedback, apiKey, fetchImpl);
      setStatusNotice(
        feedback
          ? `Marked assessment ${assessmentId.slice(0, 8)} as ${feedback.toUpperCase()} (stored only, never auto-trained).`
          : `Cleared feedback on assessment ${assessmentId.slice(0, 8)}.`,
      );
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update feedback.');
    }
  };

  const handlePurgeNow = async (): Promise<void> => {
    try {
      const res = await triggerAdminPrivacyPurge(apiKey, fetchImpl);
      setStatusNotice(
        `Retention purge completed: ${res.features_purged} feature blob(s) and ${res.assessments_purged} assessment(s) purged.`,
      );
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to trigger retention purge.');
    }
  };

  // GSAP ScrollTrigger Choreography + Magnetic Button Physics
  useGSAP(
    () => {
      const scopeEl = rootRef.current;
      if (typeof window === 'undefined' || !window.matchMedia || !scopeEl) return;

      // Skip GSAP DOM/SVG transforms in non-WebGL headless unit test runners (e.g. happy-dom)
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

        // 1. Scrubbed Scroll Depth Bar across the entire dashboard height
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
                  if (scrollPctTextRef.current) {
                    const pct = Math.round(self.progress * 100);
                    scrollPctTextRef.current.textContent = pct <= 2 ? 'top' : `depth ${pct}%`;
                  }
                },
              },
            },
          );
        }

        // 2. Progressive Batch Choreography as each deck scrolls into view
        const decks = Array.from(scopeEl.querySelectorAll<HTMLElement>('[data-scroll-deck]'));
        if (decks.length > 0) {
          ScrollTrigger.batch(decks, {
            start: 'top 96%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 22,
                scale: 0.992,
                duration: 0.62,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform',
              });
            },
          });
        }

        // 3. Scroll-Triggered SVG Bar Growth on Risk Histogram & Simulator Tier Charts
        for (const chartSel of [
          '[data-testid="scores-histogram-svg"]',
          '[data-testid="sim-results-chart-svg"]',
        ]) {
          const chartEl = scopeEl.querySelector(chartSel);
          const barCols = chartEl
            ? Array.from(chartEl.querySelectorAll<SVGGElement>('.bench-svg-bar-col'))
            : [];
          if (chartEl && barCols.length > 0) {
            gsap.from(barCols, {
              scaleY: 0.06,
              duration: 0.74,
              stagger: 0.038,
              ease: 'back.out(1.22)',
              scrollTrigger: {
                trigger: chartEl,
                start: 'top 99%',
                once: true,
              },
            });
          }
        }

        // 4. Magnetic Button Cursor Physics (`gsap.quickTo` + elastic settle) on fine pointers
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const attachMagnetic = (btn: HTMLButtonElement | null): (() => void) => {
            if (!btn) return () => undefined;
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.55, ease: 'elastic.out(1, 0.45)' });
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.55, ease: 'elastic.out(1, 0.45)' });
            const onMove = (e: MouseEvent): void => {
              const r = btn.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) * 0.24;
              const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
              xTo(dx);
              yTo(dy);
            };
            const onLeave = (): void => {
              xTo(0);
              yTo(0);
            };
            btn.addEventListener('mousemove', onMove);
            btn.addEventListener('mouseleave', onLeave);
            return () => {
              btn.removeEventListener('mousemove', onMove);
              btn.removeEventListener('mouseleave', onLeave);
            };
          };

          const cleanRefresh = attachMagnetic(refreshBtnRef.current);
          const cleanPurge = attachMagnetic(purgeBtnRef.current);
          return () => {
            cleanRefresh();
            cleanPurge();
          };
        }
        return undefined;
      });

      return () => mm.revert();
    },
    { dependencies: [activeAdminTab, passiveSimTiersCount(simResults)] },
  );

  // Delegated Zero-Reflow Cursor Spotlight & Coordinate Tracker
  const lastSpotElRef = useRef<HTMLElement | null>(null);
  const handleRootPointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (cursorHudRef.current) {
      cursorHudRef.current.textContent = `vec(${Math.round(e.clientX)}, ${Math.round(e.clientY)})`;
    }
    const target = e.target instanceof Element ? e.target : null;
    const card = target?.closest<HTMLElement>('.bench-spotlight-surface') ?? null;
    if (lastSpotElRef.current && lastSpotElRef.current !== card) {
      lastSpotElRef.current.style.setProperty('--spot-opacity', '0');
    }
    if (card) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${(e.clientX - rect.left).toFixed(0)}px`);
      card.style.setProperty('--spot-y', `${(e.clientY - rect.top).toFixed(0)}px`);
      card.style.setProperty('--spot-opacity', '1');
    }
    lastSpotElRef.current = card;
  };

  const handleRootPointerLeave = (): void => {
    if (lastSpotElRef.current) {
      lastSpotElRef.current.style.setProperty('--spot-opacity', '0');
      lastSpotElRef.current = null;
    }
  };

  const activeThreshold = scores.thresholds[selectedSensitivity] ?? {
    allow_below: 0.15,
    deny_at_or_above: 0.7,
  };
  const liveAllowCutoff = whatIfCutoffs?.allow ?? activeThreshold.allow_below;
  const liveDenyCutoff = whatIfCutoffs?.deny ?? activeThreshold.deny_at_or_above;

  const passiveSimTiers = simResults.tiers.filter((t) => t.protection_mode === 'passive');
  const allowPct = Math.max(0, Math.min(100, overview.decision_rates.allow * 100));
  const challengePct = Math.max(0, Math.min(100, overview.decision_rates.challenge * 100));
  const denyPct = Math.max(0, Math.min(100, overview.decision_rates.deny * 100));
  const p95BudgetPct = Math.min(100, Math.max(4, (overview.latency_ms.p95 / 50) * 100));

  return (
    <div
      ref={rootRef}
      data-testid="page-admin-dashboard"
      className="admin-dashboard bench-root"
      onPointerMove={handleRootPointerMove}
      onPointerLeave={handleRootPointerLeave}
    >
      {/* Compact Command Toolbar */}
      <section
        aria-labelledby="admin-dashboard-heading"
        className="bench-toolbar bench-spotlight-surface"
      >
        <div className="bench-toolbar-row">
          <div className="bench-title-group">
            <h2 id="admin-dashboard-heading" className="bench-title">
              BotGuard Security Console
            </h2>
            <span className="bench-pill" data-tone="allow">
              mode: {overview.protection_mode}
            </span>
            <span className="bench-pill">window: {overview.window_minutes}m</span>
            <span ref={cursorHudRef} className="bench-pill" aria-hidden="true">
              vec(0, 0)
            </span>
          </div>

          <div className="bench-controls-inline">
            <label htmlFor="admin-api-key-input" className="bench-label">
              Admin Key
            </label>
            <input
              id="admin-api-key-input"
              data-testid="admin-api-key-input"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="bench-input bench-input-key"
            />
            <button
              ref={refreshBtnRef}
              type="button"
              data-testid="admin-refresh-btn"
              onClick={() => void loadAll()}
              className="bench-btn-primary"
            >
              {loading ? 'Refreshing…' : 'Refresh Telemetry'}
            </button>
          </div>
        </div>

        <div className="bench-toolbar-row">
          <div
            role="group"
            aria-label="Admin console views"
            data-testid="admin-subnav-tabs"
            className="bench-segmented"
          >
            {(
              [
                { id: 'all', label: 'Control Room', testId: 'admin-tab-all' },
                {
                  id: 'kinematics',
                  label: 'Sessions & Kinematics',
                  testId: 'admin-tab-kinematics',
                },
                {
                  id: 'analytics',
                  label: 'Distributions & Tiers',
                  testId: 'admin-tab-analytics',
                },
                {
                  id: 'integration',
                  label: 'SDK Integration',
                  testId: 'admin-tab-integration',
                },
              ] as const
            ).map((tab) => {
              const isTabActive = activeAdminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={tab.testId}
                  aria-pressed={isTabActive}
                  onClick={() => setActiveAdminTab(tab.id)}
                  className="bench-seg-btn"
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="bench-auth-footnote">{overview.auth_note}</p>
        </div>

        {errorMsg && (
          <div role="alert" data-testid="admin-error-banner" className="bench-alert">
            {errorMsg}
          </div>
        )}

        {statusNotice && (
          <div role="status" data-testid="admin-status-notice" className="bench-notice">
            {statusNotice}
          </div>
        )}
      </section>

      {/* Sticky Scroll-Scrubbed Telemetry Depth Bar */}
      <div className="bench-scroll-progress-wrap" aria-hidden="true">
        <span>TELEMETRY STREAM DEPTH</span>
        <div className="bench-scroll-track">
          <div ref={scrollFillRef} className="bench-scroll-fill" />
        </div>
        <span ref={scrollPctTextRef}>top</span>
      </div>

      {/* DECK 1: FLUSH 4-CELL KPI TELEMETRY RIBBON */}
      <section
        aria-labelledby="view-overview-heading"
        data-testid="dashboard-overview"
        data-scroll-deck="kpi"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'analytics' ? 'block' : 'none',
        }}
      >
        <h3 id="view-overview-heading" className="bench-sr-only">
          System overview and active models
        </h3>

        <div className="bench-kpi-ribbon">
          <div className="bench-kpi-cell bench-spotlight-surface" data-testid="metric-rpm">
            <div className="bench-kpi-label">Throughput (5m rolling)</div>
            <div>
              <span className="bench-kpi-value">{overview.requests_per_minute.toFixed(1)}</span>
              <span className="bench-kpi-unit"> req/min</span>
            </div>
            <div className="bench-kpi-meta">
              Total assessments: <strong>{overview.total_assessments}</strong> | Last 1m:{' '}
              <strong>{overview.requests_last_1m}</strong>
            </div>
          </div>

          <div className="bench-kpi-cell bench-spotlight-surface" data-testid="metric-decisions">
            <div className="bench-kpi-label">Decision Split (Allow / Challenge / Deny)</div>
            <div className="bench-kpi-split">
              <span className="bench-split-allow">{overview.decisions.allow}A</span>
              <span className="bench-split-challenge">{overview.decisions.challenge}C</span>
              <span className="bench-split-deny">{overview.decisions.deny}D</span>
            </div>
            <div className="bench-meter-bar" aria-hidden="true">
              <div className="bench-meter-seg-allow" style={{ width: `${allowPct}%` }} />
              <div className="bench-meter-seg-challenge" style={{ width: `${challengePct}%` }} />
              <div className="bench-meter-seg-deny" style={{ width: `${denyPct}%` }} />
            </div>
            <div className="bench-kpi-meta">
              Allow {allowPct.toFixed(1)}% | Challenge {challengePct.toFixed(1)}% | Deny{' '}
              {denyPct.toFixed(1)}%
            </div>
          </div>

          <div className="bench-kpi-cell bench-spotlight-surface" data-testid="metric-latency">
            <div className="bench-kpi-label">Scoring Latency (50 ms P95 SLO)</div>
            <div>
              <span className="bench-kpi-value">{overview.latency_ms.p50.toFixed(2)}</span>
              <span className="bench-kpi-unit"> ms p50</span>
            </div>
            <div className="bench-meter-bar" aria-hidden="true">
              <div className="bench-meter-seg-allow" style={{ width: `${p95BudgetPct}%` }} />
            </div>
            <div className="bench-kpi-meta">
              Mean: {overview.latency_ms.mean.toFixed(2)} ms | p95:{' '}
              <strong>{overview.latency_ms.p95.toFixed(2)} ms</strong>
            </div>
          </div>

          <div className="bench-kpi-cell bench-spotlight-surface" data-testid="metric-models">
            <div className="bench-kpi-label">Active ONNX Inference Runtime</div>
            <div className="bench-model-table">
              <span className="bench-model-key">mouse</span>
              <span className="bench-model-val">{overview.model_versions.mouse ?? 'none'}</span>
              <span className="bench-model-key">keyboard</span>
              <span className="bench-model-val">{overview.model_versions.keyboard ?? 'none'}</span>
              <span className="bench-model-key">fusion</span>
              <span className="bench-model-val">{overview.model_versions.fusion ?? 'none'}</span>
              <span className="bench-model-key">touch</span>
              <span className="bench-model-key">
                {overview.model_versions.touch ?? 'skipped (P8)'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* DECK 2: REAL-TIME 3D GLSL BEHAVIOURAL FUSION MANIFOLD & DECISION HYPERPLANES */}
      {(activeAdminTab === 'all' || activeAdminTab === 'analytics') && (
        <ThreatManifoldStage
          allowCutoff={liveAllowCutoff}
          denyCutoff={liveDenyCutoff}
          selectedScore={selectedDetail?.score ?? null}
          selectedId={selectedDetail?.id ?? null}
          bins={scores.bins}
          totalScored={scores.total_scored}
        />
      )}

      {/* DECK 3: SIDE-BY-SIDE ANALYTICAL CHARTS PAIR (SCORE HISTOGRAM + SIMULATOR TIERS) */}
      <div
        className="bench-analytics-pair"
        data-scroll-deck="charts"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'analytics' ? 'grid' : 'none',
        }}
      >
        <section
          aria-labelledby="view-scores-heading"
          data-testid="dashboard-scores"
          className="bench-panel bench-spotlight-surface"
        >
          <div className="bench-section-head">
            <div>
              <h3 id="view-scores-heading" className="bench-section-title">
                Risk Score Distribution &amp; Threshold Zones
              </h3>
              <p className="bench-section-caption">
                Shaded policy zones across <code>[0.0, 1.0]</code> (
                <code>allow &lt; {activeThreshold.allow_below.toFixed(2)}</code>,{' '}
                <code>deny &gt;= {activeThreshold.deny_at_or_above.toFixed(2)}</code>).
              </p>
            </div>

            <div className="bench-controls-inline">
              <label htmlFor="sensitivity-select" className="bench-label">
                Policy
              </label>
              <select
                id="sensitivity-select"
                data-testid="sensitivity-select"
                value={selectedSensitivity}
                onChange={(e) =>
                  setSelectedSensitivity(e.target.value as 'high' | 'medium' | 'low')
                }
                className="bench-select"
              >
                <option value="high">high (otp_request, details_update)</option>
                <option value="medium">medium (centre_search, login)</option>
                <option value="low">low (page_view)</option>
              </select>
            </div>
          </div>

          <ResponsiveContainer height={240}>
            <BarChart
              data={scores.bins as unknown as ReadonlyArray<Record<string, unknown>>}
              ariaLabel="Risk score distribution histogram with threshold lines"
              testId="scores-histogram-svg"
            >
              <CartesianGrid strokeDasharray="2 3" />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="allow"
                name="Allow"
                stackId="decisions"
                fill="var(--status-allow-chart)"
              />
              <Bar
                dataKey="challenge"
                name="Challenge"
                stackId="decisions"
                fill="var(--status-challenge-chart)"
              />
              <Bar dataKey="deny" name="Deny" stackId="decisions" fill="var(--status-deny-chart)" />
              <ReferenceLine
                x={activeThreshold.allow_below}
                label={`allow < ${activeThreshold.allow_below.toFixed(2)}`}
                stroke="var(--status-allow-fg)"
              />
              <ReferenceLine
                x={activeThreshold.deny_at_or_above}
                label={`deny >= ${activeThreshold.deny_at_or_above.toFixed(2)}`}
                stroke="var(--status-deny-fg)"
              />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section
          aria-labelledby="view-sim-results-heading"
          data-testid="dashboard-sim-results"
          className="bench-panel bench-spotlight-surface"
        >
          <div className="bench-section-head">
            <div>
              <h3 id="view-sim-results-heading" className="bench-section-title">
                Adversarial Simulator Outcomes by Tier
              </h3>
              <p className="bench-section-caption">
                {simResults.disclaimer} Runs: <strong>{simResults.total_runs}</strong>.
              </p>
            </div>
          </div>

          {passiveSimTiers.length > 0 && (
            <ResponsiveContainer height={176}>
              <BarChart
                data={passiveSimTiers as unknown as ReadonlyArray<Record<string, unknown>>}
                height={186}
                ariaLabel="Simulator outcomes by bot tier in passive mode"
                testId="sim-results-chart-svg"
              >
                <CartesianGrid strokeDasharray="2 3" />
                <XAxis dataKey="tier" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="allowed"
                  name="Allowed"
                  stackId="sim"
                  fill="var(--status-allow-chart)"
                />
                <Bar
                  dataKey="challenged"
                  name="Challenged"
                  stackId="sim"
                  fill="var(--status-challenge-chart)"
                />
                <Bar dataKey="denied" name="Denied" stackId="sim" fill="var(--status-deny-chart)" />
                <Bar
                  dataKey="blocked_at_api"
                  name="Blocked (401)"
                  stackId="sim"
                  fill="var(--status-blocked-chart)"
                />
              </BarChart>
            </ResponsiveContainer>
          )}

          <div className="bench-table-scroll">
            <table data-testid="sim-results-table" className="bench-table">
              <thead>
                <tr>
                  <th scope="col">Mode</th>
                  <th scope="col">Tier</th>
                  <th scope="col">Total</th>
                  <th scope="col">Allow</th>
                  <th scope="col">Chal</th>
                  <th scope="col">Deny</th>
                  <th scope="col">401</th>
                  <th scope="col">Caught</th>
                  <th scope="col">Latency</th>
                </tr>
              </thead>
              <tbody>
                {simResults.tiers.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '14px 10px' }}>
                      No simulator runs recorded yet in sim_runs.jsonl.
                    </td>
                  </tr>
                ) : (
                  simResults.tiers.map((row) => {
                    const caughtPct = Math.max(0, Math.min(100, row.caught_rate * 100));
                    return (
                      <tr key={`${row.protection_mode}-${row.tier}`}>
                        <td className="bench-mono">{row.protection_mode}</td>
                        <td className="bench-mono">{row.tier}</td>
                        <td className="bench-mono">{row.total}</td>
                        <td className="bench-mono">{row.allowed}</td>
                        <td className="bench-mono">{row.challenged}</td>
                        <td className="bench-mono">{row.denied}</td>
                        <td className="bench-mono">{row.blocked_at_api}</td>
                        <td className="bench-mono">
                          <div className="bench-rate-cell">
                            <span className="bench-inline-track" aria-hidden="true">
                              <span
                                className="bench-inline-fill"
                                style={{ width: `${caughtPct}%` }}
                              />
                            </span>
                            <span>{caughtPct.toFixed(1)}%</span>
                          </div>
                        </td>
                        <td className="bench-mono">{row.mean_latency_ms.toFixed(2)} ms</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* DECK 4: GESTURE-DRIVEN POLICY THRESHOLD WHAT-IF SIMULATOR */}
      {(activeAdminTab === 'all' || activeAdminTab === 'analytics') && (
        <PolicySimulatorDeck
          bins={scores.bins}
          canonicalAllow={activeThreshold.allow_below}
          canonicalDeny={activeThreshold.deny_at_or_above}
          simAllow={liveAllowCutoff}
          simDeny={liveDenyCutoff}
          onChangeThresholds={(allow, deny) => setWhatIfCutoffs({ allow, deny })}
          onResetCanonical={() => setWhatIfCutoffs(null)}
        />
      )}

      {/* DECK 5: INTERACTIVE SIGNAL PIPELINE TOPOLOGY & 6-AXIS BIOMECHANICAL VECTOR RADAR */}
      {(activeAdminTab === 'all' || activeAdminTab === 'kinematics') && (
        <InteractiveVectorDeck overview={overview} selectedDetail={selectedDetail} />
      )}

      {/* DECK 6: SESSION STREAM & DERIVED KINEMATICS WORKBENCH */}
      <section
        aria-labelledby="view-session-detail-heading"
        data-testid="dashboard-session-detail"
        data-scroll-deck="sessions"
        className="bench-panel bench-spotlight-surface"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'kinematics' ? 'flex' : 'none',
        }}
      >
        <div className="bench-section-head">
          <div>
            <h3 id="view-session-detail-heading" className="bench-section-title">
              Session Event Stream &amp; Derived Kinematics Inspector
            </h3>
            <p className="bench-section-caption">
              Select any assessment row (click or <code>Tab</code> + <code>Enter</code>) to update
              the 3D Manifold Beacon, 6-Axis Biomechanical Radar, and 13-Rule Checklist. Raw traces
              are never stored.
            </p>
          </div>

          <div className="bench-controls-inline">
            <label htmlFor="decision-filter-select" className="bench-label">
              Verdict
            </label>
            <select
              id="decision-filter-select"
              data-testid="decision-filter-select"
              value={decisionFilter}
              onChange={(e) => setDecisionFilter(e.target.value)}
              className="bench-select"
            >
              <option value="">All decisions ({assessments.total})</option>
              <option value="allow">allow</option>
              <option value="challenge">challenge</option>
              <option value="deny">deny</option>
            </select>
          </div>
        </div>

        <div className="bench-master-detail">
          <div className="bench-table-scroll">
            <table data-testid="assessments-table" className="bench-table">
              <thead>
                <tr>
                  <th scope="col">Session ID</th>
                  <th scope="col">Action</th>
                  <th scope="col">Verdict</th>
                  <th scope="col">Score</th>
                  <th scope="col">Rules</th>
                  <th scope="col">Label</th>
                </tr>
              </thead>
              <tbody>
                {assessments.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '20px 10px' }}>
                      No assessments recorded yet. Run a resident flow or simulator session.
                    </td>
                  </tr>
                ) : (
                  assessments.items.map((item) => {
                    const isSelected = selectedDetail?.id === item.id;
                    return (
                      /* unslop-anything-ignore clickable-div */
                      <tr
                        key={item.id}
                        data-testid={`assessment-row-${item.id}`}
                        data-selected={isSelected}
                        tabIndex={0}
                        aria-label={`Inspect assessment ${item.id.slice(0, 8)} (${item.action}, ${item.decision})`}
                        onClick={() => void handleSelectAssessment(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            void handleSelectAssessment(item.id);
                          }
                        }}
                        className="bench-row-interactive"
                      >
                        <td className="bench-mono">{item.id.slice(0, 8)}</td>
                        <td>{item.action}</td>
                        <td>
                          <span className="bench-pill" data-tone={decisionTone(item.decision)}>
                            {item.decision} ({item.band})
                          </span>
                        </td>
                        <td className="bench-mono">{item.score.toFixed(3)}</td>
                        <td className="bench-mono">{item.rules_fired.length}</td>
                        <td className="bench-mono">
                          {item.feedback ? item.feedback.toUpperCase() : '-'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div data-testid="session-inspector-pane" className="bench-inspector">
            {selectedDetail ? (
              <>
                <div className="bench-inspector-head">
                  <div>
                    <div className="bench-kpi-label">Inspected Assessment ID</div>
                    <div data-testid="detail-assessment-id" className="bench-mono">
                      {selectedDetail.id}
                    </div>
                  </div>
                  <span className="bench-pill" data-tone={decisionTone(selectedDetail.decision)}>
                    {/* unslop-anything-ignore template-punctuation */}
                    {selectedDetail.decision.toUpperCase()} · band={selectedDetail.band} · score=
                    {selectedDetail.score.toFixed(3)}
                  </span>
                </div>

                <div className="bench-kpi-meta">
                  Action: <code>{selectedDetail.action}</code> | Device:{' '}
                  <code>{selectedDetail.device_class ?? 'desktop'}</code> | Eval:{' '}
                  <code>{selectedDetail.latency_ms?.toFixed(2) ?? '0.00'} ms</code>
                </div>

                <div data-testid="detail-sub-scores" className="bench-subscore-strip">
                  {[
                    { label: 'Fused Score', val: selectedDetail.score },
                    {
                      label: 'Mouse ML',
                      val: selectedDetail.sub_scores?.mouse_score ?? null,
                    },
                    {
                      label: 'Keyboard ML',
                      val: selectedDetail.sub_scores?.keyboard_score ?? null,
                    },
                    {
                      label: '13-Rule Env',
                      val: selectedDetail.sub_scores?.rule_score ?? null,
                    },
                  ].map((sc) => (
                    <div key={sc.label} className="bench-subscore-cell">
                      <div className="bench-kpi-label">{sc.label}</div>
                      <div className="bench-stat-cell-val">
                        {sc.val !== null && sc.val !== undefined ? Number(sc.val).toFixed(3) : '-'}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="bench-kpi-label">
                    Rules Fired ({selectedDetail.rules_fired.length})
                  </div>
                  <div data-testid="detail-rules-fired" className="bench-mono">
                    {selectedDetail.rules_fired.length > 0
                      ? selectedDetail.rules_fired.join(', ')
                      : 'None (all environment & integrity checks passed)'}
                  </div>
                </div>

                <div>
                  <div className="bench-kpi-label">Top Contributing Derived Factors</div>
                  <ul
                    data-testid="detail-top-features"
                    className="bench-mono"
                    style={{ margin: '4px 0 0', paddingLeft: '16px' }}
                  >
                    {selectedDetail.top_contributing_features.length === 0 ? (
                      <li>No behavioural feature factors recorded</li>
                    ) : (
                      selectedDetail.top_contributing_features.map((f) => (
                        <li key={f.feature}>
                          {f.feature}
                          {f.value !== null && f.value !== undefined
                            ? ` = ${Number(f.value).toFixed(4)}`
                            : ''}
                        </li>
                      ))
                    )}
                  </ul>
                </div>

                {selectedDetail.challenges[0] && (
                  <div className="bench-mono">
                    Step-up challenge: {selectedDetail.challenges[0].type} (outcome:{' '}
                    {selectedDetail.challenges[0].outcome ?? 'pending'})
                  </div>
                )}

                <div className="bench-controls-inline">
                  <button
                    type="button"
                    data-testid="mark-fp-btn"
                    onClick={() => void handleMarkFeedback(selectedDetail.id, 'fp')}
                    className="bench-btn-primary"
                  >
                    Mark False Positive (FP)
                  </button>
                  <button
                    type="button"
                    data-testid="mark-fn-btn"
                    onClick={() => void handleMarkFeedback(selectedDetail.id, 'fn')}
                    className="bench-btn-secondary"
                  >
                    Mark False Negative (FN)
                  </button>
                  {selectedDetail.feedback && (
                    <button
                      type="button"
                      data-testid="clear-feedback-btn"
                      onClick={() => void handleMarkFeedback(selectedDetail.id, null)}
                      className="bench-btn-secondary"
                    >
                      Clear Feedback
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="bench-section-caption">
                Select an assessment row to inspect derived features and rule evaluations.
              </div>
            )}
          </div>
        </div>

        {selectedDetail && (
          <div data-testid="kinematics-deep-inspector" className="bench-kinematics-wrap">
            <div className="bench-two-col">
              <div data-testid="detail-mouse-kinematics" className="bench-ledger-box">
                <div className="bench-ledger-header">
                  <strong>Mouse Trajectory Kinematics (120 features)</strong>
                  <span className="bench-pill">
                    score:{' '}
                    {selectedDetail.sub_scores?.mouse_score !== null &&
                    selectedDetail.sub_scores?.mouse_score !== undefined
                      ? Number(selectedDetail.sub_scores.mouse_score).toFixed(3)
                      : 'N/A'}
                  </span>
                </div>
                {(() => {
                  const mk: Record<string, number> = {
                    ...(selectedDetail.mouse_kinematics ?? {}),
                  };
                  if (selectedDetail.features) {
                    for (const [fk, fv] of Object.entries(selectedDetail.features)) {
                      if (fk.startsWith('mouse:') && typeof fv === 'number') {
                        mk[fk.slice(6)] = fv;
                      }
                    }
                  }
                  const entries = Object.entries(mk);
                  if (entries.length === 0) {
                    return (
                      <div className="bench-section-caption" style={{ padding: '12px 14px' }}>
                        No mouse movement recorded in this session (keyboard-only or direct API
                        request).
                      </div>
                    );
                  }
                  const fmt = (key: string, unit = ''): string =>
                    mk[key] !== undefined ? `${Number(mk[key]).toFixed(3)}${unit}` : '-';
                  const highlights = [
                    { label: 'Straightness', value: fmt('straightness_mean') },
                    { label: 'Mean Speed', value: fmt('speed_mean_mean', ' px/s') },
                    { label: 'Peak Speed', value: fmt('speed_max_max', ' px/s') },
                    { label: 'Speed Std', value: fmt('speed_std_mean', ' px/s') },
                    { label: 'Mean Accel', value: fmt('acc_mean_mean', ' px/s2') },
                    { label: 'Jerk Abs', value: fmt('jerk_mean_abs_mean') },
                    { label: 'Curvature', value: fmt('curvature_mean_abs_mean') },
                    { label: 'Click Dwell', value: fmt('click_dwell_mean_mean', ' ms') },
                  ];
                  return (
                    <>
                      <div className="bench-kv-grid">
                        {highlights.map((h) => (
                          <div key={h.label} className="bench-kv-row">
                            <span className="bench-kv-key">{h.label}</span>
                            <span className="bench-kv-val">{h.value}</span>
                          </div>
                        ))}
                      </div>
                      <details className="bench-raw-details">
                        <summary>All {entries.length} derived mouse vector values</summary>
                        <div className="bench-raw-scroll">
                          {entries.map(([k, v]) => (
                            <div key={k} className="bench-raw-row">
                              <span>{k}</span>
                              <strong>{Number(v).toFixed(4)}</strong>
                            </div>
                          ))}
                        </div>
                      </details>
                    </>
                  );
                })()}
              </div>

              <div data-testid="detail-keyboard-kinematics" className="bench-ledger-box">
                <div className="bench-ledger-header">
                  <strong>Keyboard Timing Kinematics (31 features)</strong>
                  <span className="bench-pill">
                    score:{' '}
                    {selectedDetail.sub_scores?.keyboard_score !== null &&
                    selectedDetail.sub_scores?.keyboard_score !== undefined
                      ? Number(selectedDetail.sub_scores.keyboard_score).toFixed(3)
                      : 'N/A'}
                  </span>
                </div>
                {(() => {
                  const kk: Record<string, number> = {
                    ...(selectedDetail.keyboard_kinematics ?? {}),
                  };
                  if (selectedDetail.features) {
                    for (const [fk, fv] of Object.entries(selectedDetail.features)) {
                      if (fk.startsWith('keyboard:') && typeof fv === 'number') {
                        kk[fk.slice(9)] = fv;
                      }
                    }
                  }
                  const entries = Object.entries(kk);
                  if (entries.length === 0) {
                    return (
                      <div className="bench-section-caption" style={{ padding: '12px 14px' }}>
                        No keystroke timing recorded in this session (mouse-only or empty payload).
                      </div>
                    );
                  }
                  const fmt = (key: string, unit = ''): string =>
                    kk[key] !== undefined ? `${Number(kk[key]).toFixed(3)}${unit}` : '-';
                  const highlights = [
                    { label: 'Key Count', value: fmt('n_keys') },
                    { label: 'Speed', value: fmt('typing_speed_cps', ' keys/s') },
                    { label: 'Dwell Mean', value: fmt('dwell_mean', ' ms') },
                    { label: 'Dwell Std', value: fmt('dwell_std', ' ms') },
                    { label: 'Flight Mean', value: fmt('flight_mean', ' ms') },
                    { label: 'Flight Std', value: fmt('flight_std', ' ms') },
                    { label: 'Rollover', value: fmt('rollover_ratio') },
                    { label: 'Paste Count', value: fmt('paste_events') },
                  ];
                  return (
                    <>
                      <div className="bench-kv-grid">
                        {highlights.map((h) => (
                          <div key={h.label} className="bench-kv-row">
                            <span className="bench-kv-key">{h.label}</span>
                            <span className="bench-kv-val">{h.value}</span>
                          </div>
                        ))}
                      </div>
                      <details className="bench-raw-details">
                        <summary>All {entries.length} derived keystroke timing values</summary>
                        <div className="bench-raw-scroll">
                          {entries.map(([k, v]) => (
                            <div key={k} className="bench-raw-row">
                              <span>{k}</span>
                              <strong>{Number(v).toFixed(4)}</strong>
                            </div>
                          ))}
                        </div>
                      </details>
                    </>
                  );
                })()}
              </div>
            </div>

            {selectedDetail.rules_checklist && selectedDetail.rules_checklist.length > 0 && (
              <div data-testid="detail-rules-checklist" className="bench-ledger-box">
                <div className="bench-ledger-header">
                  <strong>13 Deterministic Browser-Environment Rules (R01 to R13)</strong>
                </div>
                <div className="bench-rules-grid">
                  {selectedDetail.rules_checklist.map((r) => (
                    <div key={r.id} className="bench-rule-cell" data-fired={r.fired}>
                      <div>
                        <div className="bench-mono">
                          <strong>{r.id}</strong> (w={r.weight.toFixed(2)})
                        </div>
                        <div className="bench-section-caption">{r.description}</div>
                      </div>
                      <span className="bench-pill" data-tone={r.fired ? 'deny' : 'allow'}>
                        {r.fired ? 'FIRED' : 'PASS'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* DECK 7: COMPACT GOVERNANCE PAIR (FEEDBACK QUEUE + PRIVACY ENFORCEMENT) */}
      <div
        className="bench-two-col"
        data-scroll-deck="governance"
        style={{
          display: activeAdminTab === 'integration' ? 'none' : 'grid',
        }}
      >
        <section
          aria-labelledby="view-feedback-heading"
          data-testid="dashboard-feedback"
          className="bench-panel bench-spotlight-surface"
        >
          <div className="bench-section-head">
            <div>
              <h3 id="view-feedback-heading" className="bench-section-title">
                Analyst Feedback Queue
              </h3>
              <p className="bench-section-caption">
                {feedbackData.note} (<code>{feedbackData.training_policy}</code>)
              </p>
            </div>
            <span className="bench-pill">
              FP: {feedbackData.fp_count} | FN: {feedbackData.fn_count}
            </span>
          </div>

          {feedbackData.items.length === 0 ? (
            <div className="bench-section-caption">
              No assessments currently flagged as FP or FN. Select a session above to label it.
            </div>
          ) : (
            <ul data-testid="feedback-queue-list" className="bench-feedback-list">
              {feedbackData.items.map((item) => (
                <li key={item.id} className="bench-feedback-item">
                  <div>
                    <code>{item.id.slice(0, 10)}</code> |{' '}
                    <strong>{item.feedback?.toUpperCase()}</strong> ({item.decision}, score=
                    {item.score.toFixed(2)})
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleMarkFeedback(item.id, null)}
                    className="bench-btn-secondary"
                  >
                    Clear
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="view-privacy-heading"
          data-testid="dashboard-privacy"
          className="bench-panel bench-spotlight-surface"
        >
          <div className="bench-section-head">
            <h3 id="view-privacy-heading" className="bench-section-title">
              Privacy &amp; Retention Enforcement
            </h3>
            <button
              ref={purgeBtnRef}
              type="button"
              data-testid="run-purge-btn"
              onClick={() => void handlePurgeNow()}
              className="bench-btn-primary"
            >
              Run Retention Purge
            </button>
          </div>

          <div className="bench-privacy-strip">
            <div className="bench-privacy-cell">
              <div className="bench-kpi-label">Feature Storage</div>
              <div className="bench-stat-cell-val" data-testid="privacy-feature-ttl">
                {privacyData.retention_settings.store_features_in_db ? 'Enabled' : 'Disabled'} (TTL:{' '}
                {privacyData.retention_settings.feature_ttl_days}d)
              </div>
            </div>
            <div className="bench-privacy-cell">
              <div className="bench-kpi-label">Assessment Retention</div>
              <div className="bench-stat-cell-val">
                TTL: {privacyData.retention_settings.assessment_ttl_days}d
              </div>
            </div>
            <div className="bench-privacy-cell">
              <div className="bench-kpi-label">Record Counts</div>
              <div className="bench-mono" data-testid="privacy-record-counts">
                Assessments: {privacyData.record_counts.total_assessments} (features:{' '}
                {privacyData.record_counts.assessments_with_features}) | Challenges:{' '}
                {privacyData.record_counts.total_challenges}
              </div>
            </div>
            <div className="bench-privacy-cell">
              <div className="bench-kpi-label">Last Purge</div>
              <div className="bench-mono" data-testid="privacy-last-purge">
                {privacyData.last_purge.last_purge_at
                  ? `${privacyData.last_purge.last_purge_at.slice(0, 19)}Z (${privacyData.last_purge.features_purged}F/${privacyData.last_purge.assessments_purged}A)`
                  : 'Not yet run'}
              </div>
            </div>
          </div>

          <ul className="bench-section-caption" style={{ margin: 0, paddingLeft: '16px' }}>
            {privacyData.guarantees.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* DECK 8: 3-STEP SDK INTEGRATION REFERENCE */}
      <section
        aria-labelledby="view-integration-heading"
        data-testid="dashboard-integration-guide"
        data-scroll-deck="integration"
        className="bench-panel bench-spotlight-surface"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'integration' ? 'flex' : 'none',
        }}
      >
        <div>
          <h3 id="view-integration-heading" className="bench-section-title">
            SDK Integration Reference (3-Step Drop-In Protection)
          </h3>
          <p className="bench-section-caption">
            Protect any login, enrolment, or directory form with <code>@botguard/sdk</code> and
            verify tokens server-side. Full guide: <code>docs/integration_guide.md</code>.
          </p>
        </div>

        <div className="bench-two-col">
          <div className="bench-ledger-box" style={{ padding: '12px 14px' }}>
            <strong>Steps 1 &amp; 2: Browser Telemetry &amp; Token Request</strong>
            <pre className="bench-code-pre">{`import { BotGuard } from '@botguard/sdk';

BotGuard.start({ endpoint: 'http://127.0.0.1:8000' });
const res = await BotGuard.assess('login');
if (res.decision === 'allow') {
  // Attach res.token in X-Human-Token header
}`}</pre>
          </div>
          <div className="bench-ledger-box" style={{ padding: '12px 14px' }}>
            <strong>Step 3: Server-Side Token Verification</strong>
            <pre className="bench-code-pre">{`POST http://127.0.0.1:8000/v1/token/verify
Content-Type: application/json

{ "token": "<X-Human-Token>", "expected_action": "login" }
// -> { "valid": true, "band": "low" }`}</pre>
          </div>
        </div>
      </section>
    </div>
  );
}

function passiveSimTiersCount(simResults: AdminSimResultsData): number {
  return simResults.tiers.filter((t) => t.protection_mode === 'passive').length;
}
