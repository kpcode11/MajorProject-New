/**
 * Phase 9 Operational Admin Dashboard (`P9-02`) styled in Option 1 ("Telemetry Bench").
 *
 * Implements the 6 operational views + integration reference on a calm, high-density
 * engineering surface with strict `tabular-nums`, semantic-only status encoding
 * (`allow` = emerald, `challenge` = warm amber, `deny` = muted oxide crimson),
 * custom interactive SVG chart tooltips, and full light/dark token parity.
 */
import { useCallback, useEffect, useState, type ReactNode } from 'react';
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
  const [apiKey, setApiKey] = useState<string>(initialApiKey);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewData>(FALLBACK_OVERVIEW);
  const [scores, setScores] = useState<AdminScoresData>(FALLBACK_SCORES);
  const [selectedSensitivity, setSelectedSensitivity] = useState<'high' | 'medium' | 'low'>('high');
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

  const activeThreshold = scores.thresholds[selectedSensitivity] ?? {
    allow_below: 0.15,
    deny_at_or_above: 0.7,
  };

  const passiveSimTiers = simResults.tiers.filter((t) => t.protection_mode === 'passive');

  return (
    <div data-testid="page-admin-dashboard" className="admin-dashboard bench-root">
      {/* Top Command & Authentication Bar */}
      <section aria-labelledby="admin-dashboard-heading" className="bench-panel bench-command-bar">
        <div className="bench-command-top">
          <div>
            <div className="bench-badge-row">
              <span className="bench-pill" data-tone="allow">
                Telemetry bench
              </span>
              <span className="bench-pill">mode: {overview.protection_mode}</span>
            </div>
            <h2 id="admin-dashboard-heading" className="bench-title">
              Operational BotGuard Dashboard
            </h2>
            <p className="bench-subtitle">{overview.auth_note}</p>
          </div>

          <div className="bench-auth-controls">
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
              type="button"
              data-testid="admin-refresh-btn"
              onClick={() => void loadAll()}
              className="bench-btn-primary"
            >
              {loading ? 'Refreshing…' : 'Refresh Telemetry'}
            </button>
          </div>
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

        {/* Segmented Sub-Navigation */}
        <div
          role="group"
          aria-label="Admin console views"
          data-testid="admin-subnav-tabs"
          className="bench-tabs"
        >
          {(
            [
              { id: 'all', label: 'All operational views', testId: 'admin-tab-all' },
              {
                id: 'kinematics',
                label: 'Session kinematics & 13-rule inspector',
                testId: 'admin-tab-kinematics',
              },
              {
                id: 'analytics',
                label: 'Traffic & simulator analytics',
                testId: 'admin-tab-analytics',
              },
              {
                id: 'integration',
                label: 'SDK integration reference',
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
                className="bench-tab"
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. SYSTEM OVERVIEW & ACTIVE MODELS */}
      <section
        aria-labelledby="view-overview-heading"
        data-testid="dashboard-overview"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'analytics' ? 'block' : 'none',
        }}
      >
        <div className="bench-section-head">
          <h3 id="view-overview-heading" className="bench-section-title">
            1. System Overview &amp; Active Models
          </h3>
        </div>

        <div className="bench-kpi-grid">
          <div className="bench-kpi-card" data-testid="metric-rpm">
            <div className="bench-kpi-label">Requests / Min (5m window)</div>
            <div className="bench-kpi-value">{overview.requests_per_minute.toFixed(1)}</div>
            <div className="bench-kpi-meta">
              Total assessments: <strong>{overview.total_assessments}</strong> | Last 1m:{' '}
              <strong>{overview.requests_last_1m}</strong>
            </div>
          </div>

          <div className="bench-kpi-card" data-testid="metric-decisions">
            <div className="bench-kpi-label">Allow / Challenge / Deny Split</div>
            <div className="bench-kpi-split">
              <span className="bench-split-allow">{overview.decisions.allow}A</span>
              <span className="bench-split-challenge">{overview.decisions.challenge}C</span>
              <span className="bench-split-deny">{overview.decisions.deny}D</span>
            </div>
            <div className="bench-kpi-meta">
              Allow {(overview.decision_rates.allow * 100).toFixed(1)}% | Challenge{' '}
              {(overview.decision_rates.challenge * 100).toFixed(1)}% | Deny{' '}
              {(overview.decision_rates.deny * 100).toFixed(1)}%
            </div>
          </div>

          <div className="bench-kpi-card" data-testid="metric-latency">
            <div className="bench-kpi-label">Scoring Latency (ms)</div>
            <div className="bench-kpi-value">
              {overview.latency_ms.p50.toFixed(2)}
              <span className="bench-kpi-unit"> ms p50</span>
            </div>
            <div className="bench-kpi-meta">
              Mean: {overview.latency_ms.mean.toFixed(2)} ms | p95:{' '}
              <strong>{overview.latency_ms.p95.toFixed(2)} ms</strong>
            </div>
          </div>

          <div className="bench-kpi-card" data-testid="metric-models">
            <div className="bench-kpi-label">Loaded ONNX Models</div>
            <div className="bench-model-grid">
              <div>
                <span className="bench-model-key">mouse: </span>
                <span className="bench-model-val">{overview.model_versions.mouse ?? 'none'}</span>
              </div>
              <div>
                <span className="bench-model-key">keyboard: </span>
                <span className="bench-model-val">
                  {overview.model_versions.keyboard ?? 'none'}
                </span>
              </div>
              <div>
                <span className="bench-model-key">fusion: </span>
                <span className="bench-model-val">{overview.model_versions.fusion ?? 'none'}</span>
              </div>
              <div>
                <span className="bench-model-key">touch: </span>
                <span className="bench-model-key">
                  {overview.model_versions.touch ?? 'skipped (P8)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SCORE DISTRIBUTION HISTOGRAM WITH POLICY THRESHOLD LINES */}
      <section
        aria-labelledby="view-scores-heading"
        data-testid="dashboard-scores"
        className="bench-panel"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'analytics' ? 'block' : 'none',
        }}
      >
        <div className="bench-section-head">
          <div>
            <h3 id="view-scores-heading" className="bench-section-title">
              2. Risk Score Distribution &amp; Policy Thresholds
            </h3>
            <p className="bench-section-caption">
              Stacked decision histogram across <code>[0.0, 1.0]</code> with policy reference lines
              (<code>allow_below={activeThreshold.allow_below.toFixed(2)}</code>,{' '}
              <code>deny_at_or_above={activeThreshold.deny_at_or_above.toFixed(2)}</code>).
            </p>
          </div>

          <div className="bench-auth-controls">
            <label htmlFor="sensitivity-select" className="bench-label">
              Threshold class
            </label>
            <select
              id="sensitivity-select"
              data-testid="sensitivity-select"
              value={selectedSensitivity}
              onChange={(e) => setSelectedSensitivity(e.target.value as 'high' | 'medium' | 'low')}
              className="bench-select"
            >
              <option value="high">high (otp_request, details_update)</option>
              <option value="medium">medium (centre_search, login)</option>
              <option value="low">low (page_view)</option>
            </select>
          </div>
        </div>

        <ResponsiveContainer height={250}>
          <BarChart
            data={scores.bins as unknown as ReadonlyArray<Record<string, unknown>>}
            ariaLabel="Risk score distribution histogram with threshold lines"
            testId="scores-histogram-svg"
          >
            <CartesianGrid strokeDasharray="3 3" />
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

      {/* 3. SESSION ASSESSMENTS & DERIVED FEATURE INSPECTOR */}
      <section
        aria-labelledby="view-session-detail-heading"
        data-testid="dashboard-session-detail"
        className="bench-panel"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'kinematics' ? 'block' : 'none',
        }}
      >
        <div className="bench-section-head">
          <div>
            <h3 id="view-session-detail-heading" className="bench-section-title">
              3. Session Assessments &amp; Derived Feature Inspector
            </h3>
            <p className="bench-section-caption">
              Inspect per-session decision, risk band, fired rules, and top contributing derived
              features (raw coordinate and keystroke traces are never persisted).
            </p>
          </div>

          <div className="bench-auth-controls">
            <label htmlFor="decision-filter-select" className="bench-label">
              Filter decision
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
          {/* Left: Assessments Table */}
          <div className="bench-table-scroll">
            <table data-testid="assessments-table" className="bench-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Action</th>
                  <th scope="col">Decision</th>
                  <th scope="col">Score</th>
                  <th scope="col">Rules</th>
                  <th scope="col">Feedback</th>
                </tr>
              </thead>
              <tbody>
                {assessments.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '18px 10px' }}>
                      No assessments recorded yet. Execute a portal flow or simulator run.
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

          {/* Right: Session Detail Inspector */}
          <div data-testid="session-inspector-pane" className="bench-inspector">
            {selectedDetail ? (
              <>
                <div className="bench-inspector-head">
                  <div>
                    <div className="bench-kpi-label">Session Assessment ID</div>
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

                <div>
                  Action: <code>{selectedDetail.action}</code> | Device:{' '}
                  <code>{selectedDetail.device_class ?? 'desktop'}</code> | Latency:{' '}
                  <code>{selectedDetail.latency_ms?.toFixed(2) ?? '0.00'} ms</code>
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
                  <div className="bench-kpi-label">
                    Top Contributing Derived Features (no raw traces)
                  </div>
                  <ul
                    data-testid="detail-top-features"
                    className="bench-mono"
                    style={{ margin: '4px 0 0', paddingLeft: '18px' }}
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

                {/* Per-Modality Score Breakdown */}
                <div data-testid="detail-sub-scores" className="bench-subscore-grid">
                  {[
                    { label: 'Final Verdict Score', val: selectedDetail.score },
                    {
                      label: 'Mouse ML Score',
                      val: selectedDetail.sub_scores?.mouse_score ?? null,
                    },
                    {
                      label: 'Keyboard ML Score',
                      val: selectedDetail.sub_scores?.keyboard_score ?? null,
                    },
                    {
                      label: '13-Rule Env Score',
                      val: selectedDetail.sub_scores?.rule_score ?? null,
                    },
                  ].map((sc) => (
                    <div key={sc.label} className="bench-stat-cell">
                      <div className="bench-kpi-label">{sc.label}</div>
                      <div className="bench-stat-cell-val">
                        {sc.val !== null && sc.val !== undefined ? Number(sc.val).toFixed(3) : '-'}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bench-auth-controls">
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
              <div>Select an assessment row to inspect derived features and rule evaluations.</div>
            )}
          </div>
        </div>

        {/* DETAILED USER MOUSE & KEYBOARD KINEMATICS + 13-RULE CHECKLIST */}
        {selectedDetail && (
          <div data-testid="kinematics-deep-inspector" className="bench-kinematics-wrap">
            <div>
              <h4 className="bench-section-title">
                Per-Session Mouse &amp; Keyboard Kinematics + 13-Rule Checklist
              </h4>
              <p className="bench-section-caption">
                Derived biomechanical and timing statistics for session{' '}
                <code>{selectedDetail.id.slice(0, 8)}</code>. Only mathematical aggregates and
                coarse key classes are computed; typed characters are never collected.
              </p>
            </div>

            <div className="bench-two-col">
              {/* Mouse Kinematics Card */}
              <div data-testid="detail-mouse-kinematics" className="bench-subpanel">
                <div className="bench-section-head" style={{ marginBottom: 0 }}>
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
                      <div className="bench-section-caption">
                        No mouse movement recorded in this session (keyboard-only or direct API
                        request).
                      </div>
                    );
                  }
                  const fmt = (key: string, unit = ''): string =>
                    mk[key] !== undefined ? `${Number(mk[key]).toFixed(3)}${unit}` : '-';
                  const highlights = [
                    { label: 'Path Straightness (0-1)', value: fmt('straightness_mean') },
                    { label: 'Mean Speed', value: fmt('speed_mean_mean', ' px/s') },
                    { label: 'Peak Speed', value: fmt('speed_max_max', ' px/s') },
                    { label: 'Speed Std Dev', value: fmt('speed_std_mean', ' px/s') },
                    { label: 'Mean Acceleration', value: fmt('acc_mean_mean', ' px/s2') },
                    { label: 'Jerk Smoothness', value: fmt('jerk_mean_abs_mean') },
                    { label: 'Path Curvature', value: fmt('curvature_mean_abs_mean') },
                    { label: 'Direction Changes', value: fmt('n_direction_changes_mean') },
                    { label: 'Click Hold Dwell', value: fmt('click_dwell_mean_mean', ' ms') },
                    { label: 'Sampling dt Mean', value: fmt('dt_mean_mean', ' ms') },
                    { label: 'Sampling dt Std', value: fmt('dt_std_mean', ' ms') },
                    { label: 'Window Points', value: fmt('window_n_points') },
                  ];
                  return (
                    <>
                      <div className="bench-highlight-grid">
                        {highlights.map((h) => (
                          <div key={h.label} className="bench-stat-cell">
                            <div className="bench-kpi-label">{h.label}</div>
                            <div className="bench-stat-cell-val">{h.value}</div>
                          </div>
                        ))}
                      </div>
                      <div className="bench-raw-scroll">
                        {entries.map(([k, v]) => (
                          <div key={k} className="bench-raw-row">
                            <span>{k}</span>
                            <strong>{Number(v).toFixed(4)}</strong>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Keyboard Kinematics Card */}
              <div data-testid="detail-keyboard-kinematics" className="bench-subpanel">
                <div className="bench-section-head" style={{ marginBottom: 0 }}>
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
                      <div className="bench-section-caption">
                        No keystroke timing recorded in this session (mouse-only or empty payload).
                      </div>
                    );
                  }
                  const fmt = (key: string, unit = ''): string =>
                    kk[key] !== undefined ? `${Number(kk[key]).toFixed(3)}${unit}` : '-';
                  const highlights = [
                    { label: 'Key Count (n_keys)', value: fmt('n_keys') },
                    { label: 'Typing Speed', value: fmt('typing_speed_cps', ' keys/s') },
                    { label: 'Key Hold Dwell Mean', value: fmt('dwell_mean', ' ms') },
                    { label: 'Key Hold Dwell Std', value: fmt('dwell_std', ' ms') },
                    { label: 'Flight Time Mean', value: fmt('flight_mean', ' ms') },
                    { label: 'Flight Time Std', value: fmt('flight_std', ' ms') },
                    { label: 'Rollover Ratio', value: fmt('rollover_ratio') },
                    { label: 'Constant-Interval Ratio', value: fmt('identical_interval_fraction') },
                    { label: 'Burst Count', value: fmt('burst_count') },
                    { label: 'Pause Count (>500ms)', value: fmt('pause_count') },
                    { label: 'Backspace Ratio', value: fmt('backspace_ratio') },
                    { label: 'Paste Events', value: fmt('paste_events') },
                  ];
                  return (
                    <>
                      <div className="bench-highlight-grid">
                        {highlights.map((h) => (
                          <div key={h.label} className="bench-stat-cell">
                            <div className="bench-kpi-label">{h.label}</div>
                            <div className="bench-stat-cell-val">{h.value}</div>
                          </div>
                        ))}
                      </div>
                      <div className="bench-raw-scroll">
                        {entries.map(([k, v]) => (
                          <div key={k} className="bench-raw-row">
                            <span>{k}</span>
                            <strong>{Number(v).toFixed(4)}</strong>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* 13-Rule Deterministic Checklist */}
            {selectedDetail.rules_checklist && selectedDetail.rules_checklist.length > 0 && (
              <div data-testid="detail-rules-checklist" className="bench-subpanel">
                <strong>13 Deterministic Browser-Environment Rules (R01 to R13)</strong>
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

      {/* 4. BOT SIMULATOR RESULTS PER TIER */}
      <section
        aria-labelledby="view-sim-results-heading"
        data-testid="dashboard-sim-results"
        className="bench-panel"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'analytics' ? 'block' : 'none',
        }}
      >
        <div className="bench-section-head">
          <div>
            <h3 id="view-sim-results-heading" className="bench-section-title">
              4. Bot Simulator Results per Tier (<code>sim_runs.jsonl</code>)
            </h3>
            <p className="bench-section-caption">
              {simResults.disclaimer} Total recorded sessions:{' '}
              <strong>{simResults.total_runs}</strong>.
            </p>
          </div>
        </div>

        {passiveSimTiers.length > 0 && (
          <ResponsiveContainer height={224}>
            <BarChart
              data={passiveSimTiers as unknown as ReadonlyArray<Record<string, unknown>>}
              ariaLabel="Simulator outcomes by bot tier in passive mode"
              testId="sim-results-chart-svg"
            >
              <CartesianGrid strokeDasharray="3 3" />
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
                name="Blocked at API (401)"
                stackId="sim"
                fill="var(--status-blocked-chart)"
              />
            </BarChart>
          </ResponsiveContainer>
        )}

        <div className="bench-table-scroll" style={{ marginTop: '16px' }}>
          <table data-testid="sim-results-table" className="bench-table">
            <thead>
              <tr>
                <th scope="col">Mode</th>
                <th scope="col">Tier</th>
                <th scope="col">Total</th>
                <th scope="col">Allowed</th>
                <th scope="col">Challenged</th>
                <th scope="col">Denied</th>
                <th scope="col">Blocked at API</th>
                <th scope="col">Caught Rate</th>
                <th scope="col">Mean Latency</th>
              </tr>
            </thead>
            <tbody>
              {simResults.tiers.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '16px 10px' }}>
                    No simulator runs recorded yet in results/system/sim_runs.jsonl.
                  </td>
                </tr>
              ) : (
                simResults.tiers.map((row) => (
                  <tr key={`${row.protection_mode}-${row.tier}`}>
                    <td className="bench-mono">{row.protection_mode}</td>
                    <td className="bench-mono">{row.tier}</td>
                    <td className="bench-mono">{row.total}</td>
                    <td className="bench-mono">{row.allowed}</td>
                    <td className="bench-mono">{row.challenged}</td>
                    <td className="bench-mono">{row.denied}</td>
                    <td className="bench-mono">{row.blocked_at_api}</td>
                    <td className="bench-mono">{(row.caught_rate * 100).toFixed(1)}%</td>
                    <td className="bench-mono">{row.mean_latency_ms.toFixed(2)} ms</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. FEEDBACK QUEUE & 6. PRIVACY PANEL */}
      <div
        className="bench-two-col"
        style={{
          display: activeAdminTab === 'integration' ? 'none' : 'grid',
        }}
      >
        <section
          aria-labelledby="view-feedback-heading"
          data-testid="dashboard-feedback"
          className="bench-panel"
        >
          <div className="bench-section-head">
            <h3 id="view-feedback-heading" className="bench-section-title">
              5. Analyst Feedback Queue
            </h3>
            <span className="bench-pill">
              FP: {feedbackData.fp_count} | FN: {feedbackData.fn_count}
            </span>
          </div>
          <p className="bench-section-caption" style={{ marginBottom: '14px' }}>
            {feedbackData.note} (<code>{feedbackData.training_policy}</code>)
          </p>

          {feedbackData.items.length === 0 ? (
            <div className="bench-section-caption">
              No assessments currently marked as FP or FN. Select a session above to flag it.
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
          className="bench-panel"
        >
          <div className="bench-section-head">
            <h3 id="view-privacy-heading" className="bench-section-title">
              6. Privacy &amp; Retention Enforcement
            </h3>
            <button
              type="button"
              data-testid="run-purge-btn"
              onClick={() => void handlePurgeNow()}
              className="bench-btn-primary"
            >
              Run Retention Purge
            </button>
          </div>

          <div className="bench-subscore-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="bench-stat-cell">
              <div className="bench-kpi-label">Feature Storage</div>
              <div className="bench-stat-cell-val" data-testid="privacy-feature-ttl">
                {privacyData.retention_settings.store_features_in_db ? 'Enabled' : 'Disabled'} (TTL:{' '}
                {privacyData.retention_settings.feature_ttl_days}d)
              </div>
            </div>
            <div className="bench-stat-cell">
              <div className="bench-kpi-label">Assessment Retention</div>
              <div className="bench-stat-cell-val">
                TTL: {privacyData.retention_settings.assessment_ttl_days}d
              </div>
            </div>
            <div className="bench-stat-cell">
              <div className="bench-kpi-label">Record Counts</div>
              <div className="bench-mono" data-testid="privacy-record-counts">
                Assessments: {privacyData.record_counts.total_assessments} (features:{' '}
                {privacyData.record_counts.assessments_with_features}) | Challenges:{' '}
                {privacyData.record_counts.total_challenges}
              </div>
            </div>
            <div className="bench-stat-cell">
              <div className="bench-kpi-label">Last Purge</div>
              <div className="bench-mono" data-testid="privacy-last-purge">
                {privacyData.last_purge.last_purge_at
                  ? `${privacyData.last_purge.last_purge_at.slice(0, 19)}Z (${privacyData.last_purge.features_purged}F/${privacyData.last_purge.assessments_purged}A)`
                  : 'Not yet run'}
              </div>
            </div>
          </div>

          <ul className="bench-section-caption" style={{ margin: '12px 0 0', paddingLeft: '18px' }}>
            {privacyData.guarantees.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* 7. PLUG-AND-PLAY WEBSITE INTEGRATION REFERENCE */}
      <section
        aria-labelledby="view-integration-heading"
        data-testid="dashboard-integration-guide"
        className="bench-panel"
        style={{
          display: activeAdminTab === 'all' || activeAdminTab === 'integration' ? 'block' : 'none',
        }}
      >
        <h3 id="view-integration-heading" className="bench-section-title">
          7. SDK Integration Reference (Any Web Application in 3 Steps)
        </h3>
        <p className="bench-section-caption" style={{ marginBottom: '14px' }}>
          Passive BotGuard is decoupled from the demonstration portal. Protect any login, enrolment,
          or directory form in three steps and inspect assessments in this bench. Full
          documentation: <code>docs/integration_guide.md</code>.
        </p>

        <div className="bench-two-col">
          <div className="bench-subpanel">
            <strong>Steps 1 &amp; 2: Frontend Browser SDK</strong>
            <pre className="bench-code-pre">{`import { BotGuard } from '@botguard/sdk';

// 1. Start passive collection on page load
BotGuard.start({ endpoint: 'http://127.0.0.1:8000' });

// 2. Assess before submitting any protected form
const res = await BotGuard.assess('login');
if (res.decision === 'allow') {
  // Send res.token in X-Human-Token header
}`}</pre>
          </div>
          <div className="bench-subpanel">
            <strong>Step 3: Backend Token Verification</strong>
            <pre className="bench-code-pre">{`POST http://127.0.0.1:8000/v1/token/verify
Content-Type: application/json

{
  "token": "<X-Human-Token from browser>",
  "expected_action": "login"
}
// Returns: { "valid": true, "band": "low" }`}</pre>
          </div>
        </div>
      </section>
    </div>
  );
}
