/**
 * Mock Resident Services Portal — DEMO — not a government portal (P7-01, P7-02).
 *
 * Wraps the portal shell in `BotGuardProvider` (with our custom Option 1 tactile step-up
 * challenge handler), renders the prominent academic demonstration disclaimer, and switches
 * surface personalities cleanly between the Civic Ledger (`portal/`) and Telemetry Bench
 * (`dashboard/` / `?page=admin`).
 */
import type { BotGuardStartOptions } from '@botguard/sdk';
import { BotGuardProvider, useBotGuard } from '@botguard/sdk/react';
import { useEffect, useState, type ReactNode } from 'react';
import { portalChallengeHandler } from './challengeRenderer.js';
import { AdminDashboardPage } from './pages/AdminDashboardPage.js';
import { CentreSearchPage } from './pages/CentreSearchPage.js';
import { LandingPage, type PortalPageId } from './pages/LandingPage.js';
import { ResidentLoginPage } from './pages/ResidentLoginPage.js';
import { UpdateDetailsPage } from './pages/UpdateDetailsPage.js';

export const DEMO_DISCLAIMER_TEXT = 'DEMO — not a government portal';

const PORTAL_BOTGUARD_OPTIONS: BotGuardStartOptions = {
  challengeHandler: portalChallengeHandler,
};

const NAV_ITEMS: ReadonlyArray<{ id: PortalPageId; label: string; testId: string }> = [
  { id: 'landing', label: 'Overview', testId: 'nav-landing' },
  { id: 'login', label: 'Resident login', testId: 'nav-login' },
  { id: 'update-details', label: 'Update details', testId: 'nav-update-details' },
  { id: 'centre-search', label: 'Centre search', testId: 'nav-centre-search' },
  { id: 'admin', label: 'Admin dashboard', testId: 'nav-admin' },
];

function isStandaloneAdminPort(): boolean {
  return typeof window !== 'undefined' && window.location?.port === '5174';
}

function isPortalPageId(val: string | null): val is PortalPageId {
  return (
    val === 'landing' ||
    val === 'login' ||
    val === 'update-details' ||
    val === 'centre-search' ||
    val === 'admin'
  );
}

function resolveInitialPage(explicitPage?: PortalPageId): PortalPageId {
  if (explicitPage) return explicitPage;
  if (typeof window === 'undefined') return 'landing';
  if (isStandaloneAdminPort()) return 'admin';
  const params = new URLSearchParams(window.location.search);
  const queryPage = params.get('page');
  if (isPortalPageId(queryPage)) {
    return queryPage;
  }
  const hashPage = window.location.hash.replace(/^#\/?/, '');
  if (isPortalPageId(hashPage)) {
    return hashPage;
  }
  return 'landing';
}

export function PortalStatusBadge(): ReactNode {
  const { running, assessing, lastResponse } = useBotGuard();
  return (
    <div
      data-testid="botguard-status"
      data-band={lastResponse?.band ?? 'low'}
      aria-live="polite"
      className="portal-status"
    >
      <svg
        className="portal-status-glyph"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M8 1.75L13.25 3.85V7.65C13.25 11.02 11.02 13.78 8 14.5C4.98 13.78 2.75 11.02 2.75 7.65V3.85L8 1.75Z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M5.6 8.1L7.25 9.75L10.6 6.35"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>Passive BotGuard: {running ? 'Active' : 'Idle'}</span>
      {assessing && <span>(Assessing…)</span>}
      {lastResponse && (
        <span data-testid="last-decision" className="portal-status-decision">
          Last decision: {lastResponse.decision} ({lastResponse.band})
        </span>
      )}
    </div>
  );
}

export interface PortalShellProps {
  initialPage?: PortalPageId;
}

export function PortalShell({ initialPage }: PortalShellProps = {}): ReactNode {
  const [activePage, setActivePage] = useState<PortalPageId>(() => resolveInitialPage(initialPage));
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('botguard-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem('botguard-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || initialPage !== undefined || isStandaloneAdminPort()) {
      return undefined;
    }
    try {
      const url = new URL(window.location.href);
      const current = url.searchParams.get('page') ?? 'landing';
      if (current !== activePage) {
        if (activePage === 'landing') {
          url.searchParams.delete('page');
        } else {
          url.searchParams.set('page', activePage);
        }
        window.history.pushState({ page: activePage }, '', url.toString());
      }
    } catch {
      /* ignore URL sync errors in synthetic test URLs */
    }
    return undefined;
  }, [activePage, initialPage]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onPopState = (): void => {
      setActivePage(resolveInitialPage());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const isConsole = activePage === 'admin';

  return (
    <div className="portal-app" data-theme={theme} data-surface={isConsole ? 'console' : 'civic'}>
      <a href="#portal-main-content" className="portal-skip-link" data-testid="skip-to-main">
        Skip to main content
      </a>
      {/* unslop-anything-ignore em-dash */}
      <div
        role="region"
        aria-label="Demonstration disclaimer"
        data-testid="demo-disclaimer-banner"
        className="portal-disclaimer"
      >
        {DEMO_DISCLAIMER_TEXT} — Academic research prototype for passive bot detection (SIH1672). Do
        not enter real personal identifiers.
      </div>

      <header className="portal-header">
        <div className="portal-header-inner">
          <div className="portal-brand">
            <div className="portal-mark" aria-hidden="true">
              BG
            </div>
            <div className="portal-brand-copy">
              <span className="portal-brand-title">
                {isConsole ? 'BotGuard telemetry bench' : 'Resident citizen services'}
              </span>
              <span className="portal-brand-subtitle">
                {isConsole
                  ? 'Operational observability and privacy enforcement (SIH1672)'
                  : 'Passive behavioural verification replacing CAPTCHA puzzles'}
              </span>
            </div>
          </div>
          <div className="portal-header-actions">
            <PortalStatusBadge />
            <button
              type="button"
              className="portal-theme-toggle"
              data-testid="theme-toggle"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              aria-pressed={theme === 'dark'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>

        <nav aria-label="Portal sections" className="portal-nav">
          <div className="portal-nav-inner">
            {isStandaloneAdminPort() ? (
              <>
                <button
                  type="button"
                  data-testid="nav-admin"
                  aria-current="page"
                  onClick={() => setActivePage('admin')}
                  className="portal-nav-button"
                  data-active="true"
                >
                  Security console
                </button>
                <a
                  href="http://127.0.0.1:5173"
                  target="_blank"
                  rel="noreferrer"
                  className="portal-nav-button"
                >
                  Open resident portal (port 5173)
                </a>
              </>
            ) : (
              <>
                {NAV_ITEMS.filter((item) => item.id !== 'admin').map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={item.testId}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setActivePage(item.id)}
                      className="portal-nav-button"
                      data-active={isActive}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  data-testid="nav-admin"
                  aria-current={isConsole ? 'page' : undefined}
                  onClick={() => setActivePage('admin')}
                  className="portal-nav-button admin"
                  data-active={isConsole}
                >
                  Security console
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      <main id="portal-main-content" tabIndex={-1} className="portal-main">
        {activePage === 'landing' && <LandingPage onNavigate={setActivePage} theme={theme} />}
        {activePage === 'login' && <ResidentLoginPage />}
        {activePage === 'update-details' && <UpdateDetailsPage />}
        {activePage === 'centre-search' && <CentreSearchPage />}
        {activePage === 'admin' && <AdminDashboardPage />}
      </main>

      <footer className="portal-footer">
        <div className="portal-footer-inner">
          <span>{DEMO_DISCLAIMER_TEXT}</span>
          <span>Local-only research target (127.0.0.1)</span>
        </div>
      </footer>
    </div>
  );
}

export interface AppProps {
  initialPage?: PortalPageId;
}

export function App({ initialPage }: AppProps = {}): ReactNode {
  return (
    <BotGuardProvider options={PORTAL_BOTGUARD_OPTIONS}>
      <PortalShell initialPage={initialPage} />
    </BotGuardProvider>
  );
}

export default App;
