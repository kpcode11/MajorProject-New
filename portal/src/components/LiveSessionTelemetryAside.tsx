/**
 * Live Session Telemetry & Wire Payload Aside (`LiveSessionTelemetryAside.tsx`).
 *
 * Mounted alongside Resident Login, Update Details, and Centre Search forms.
 * Uses direct DOM refs for ephemeral pointer/keystroke timing counters so typing and mouse
 * motion stay at 60fps with zero extra React re-renders and zero typed character access.
 */
import { useBotGuard } from '@botguard/sdk/react';
import { useEffect, useRef, type ReactNode } from 'react';

export interface LiveSessionTelemetryAsideProps {
  ariaLabel: string;
  heading: string;
  actionName: string;
  sensitivityLabel: string;
  wirePayloadPreview: string;
  neverSentSummary: string;
}

export function LiveSessionTelemetryAside({
  ariaLabel,
  heading,
  actionName,
  sensitivityLabel,
  wirePayloadPreview,
  neverSentSummary,
}: LiveSessionTelemetryAsideProps): ReactNode {
  const { running, lastResponse } = useBotGuard();
  const pointerSamplesRef = useRef<HTMLDivElement>(null);
  const keyIntervalsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let pointerCount = 0;
    let keyCount = 0;

    const onMouseMove = (): void => {
      pointerCount = Math.min(600, pointerCount + 1);
      if (pointerSamplesRef.current) {
        pointerSamplesRef.current.textContent = `${pointerCount} / 600`;
      }
    };

    const onKeyDown = (): void => {
      keyCount = Math.min(300, keyCount + 1);
      if (keyIntervalsRef.current) {
        keyIntervalsRef.current.textContent = `${keyCount} / 300`;
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <aside className="portal-receipt-aside" aria-label={ariaLabel}>
      <h3>{heading}</h3>

      <div className="portal-live-meters" aria-hidden="true">
        <div className="portal-live-meter">
          <div className="portal-live-meter-label">Pointer ring buffer</div>
          <div ref={pointerSamplesRef} className="portal-live-meter-val">
            0 / 600
          </div>
        </div>
        <div className="portal-live-meter">
          <div className="portal-live-meter-label">Key timing events</div>
          <div ref={keyIntervalsRef} className="portal-live-meter-val">
            0 / 300
          </div>
        </div>
      </div>

      <div>
        <div className="portal-live-meter-label" style={{ marginBottom: '6px' }}>
          Outbound wire payload preview
        </div>
        <pre className="portal-wire-preview">{wirePayloadPreview}</pre>
      </div>

      <dl className="portal-receipt-dl">
        <div>
          <dt>Action &amp; policy tier</dt>
          <dd>
            <code>{actionName}</code> ({sensitivityLabel}) | collector:{' '}
            <strong>{running ? 'active' : 'idle'}</strong>
          </dd>
        </div>
        {lastResponse && (
          <div>
            <dt>Latest session verdict</dt>
            <dd>
              Decision: <code>{lastResponse.decision}</code> | Risk band:{' '}
              <code>{lastResponse.band}</code>
            </dd>
          </div>
        )}
        <div>
          <dt>Never collected or transmitted</dt>
          <dd>{neverSentSummary}</dd>
        </div>
      </dl>
    </aside>
  );
}
