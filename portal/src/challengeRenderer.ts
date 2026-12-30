/**
 * Custom Option 1 ("Civic Ledger") tactile press-and-hold step-up challenge renderer.
 *
 * Plugs into `@botguard/sdk` via `createChallengeHandler({ renderer })` so `sdk/` remains
 * completely untouched while providing:
 *  - Full light/dark theme fidelity via CSS custom properties in `styles.css`.
 *  - Physical press compression and smooth GSAP progress feedback (respecting `prefers-reduced-motion`).
 *  - Complete preservation of all `data-testid` hooks, ARIA progressbar/live regions, focus trap,
 *    `Escape` cancellation, and single-press keyboard verification (`stepup-kb-btn`).
 */
import {
  type ChallengeHandler,
  type ChallengeRenderContext,
  createChallengeHandler,
} from '@botguard/sdk';
import gsap from 'gsap';

const round1 = (v: number): number => Math.round(v * 10) / 10;

function prefersReducedMotion(doc: Document): boolean {
  const win = doc.defaultView;
  return Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function createEl<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  attrs: Record<string, string> = {},
  text?: string,
): HTMLElementTagNameMap[K] {
  const el = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

export function civicPressHoldRenderer(ctx: ChallengeRenderContext): () => void {
  const now = () => performance.now();
  const doc = ctx.container.ownerDocument;
  const holdTargetMs = Math.max(100, ctx.challenge.hold_ms);
  const reducedMotion = prefersReducedMotion(doc);

  const previousActive = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;

  const backdrop = createEl(doc, 'div', {
    class: 'botguard-challenge-backdrop',
    'data-testid': 'stepup-backdrop',
  });

  const dialog = createEl(doc, 'div', {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'botguard-challenge-title',
    'aria-describedby': 'botguard-challenge-desc',
    'data-testid': 'stepup-dialog',
    'data-hold-ms': String(holdTargetMs),
    class: 'botguard-challenge-dialog',
  });

  const title = createEl(doc, 'h2', { id: 'botguard-challenge-title' }, 'Step-up presence check');

  const secs = (holdTargetMs / 1000).toFixed(1);
  const desc = createEl(
    doc,
    'p',
    {
      id: 'botguard-challenge-desc',
      class: 'botguard-challenge-desc',
    },
    `Press and hold the verification control for ${secs} seconds, or choose the single-press keyboard option below. No visual puzzle is required.`,
  );

  const meterRow = createEl(doc, 'div', {
    class: 'botguard-challenge-meter-row',
    'aria-hidden': 'true',
  });
  const meterLabel = createEl(doc, 'span', {}, 'Hold duration');
  const meterReadout = createEl(doc, 'span', {}, `0.0s / ${secs}s`);
  meterRow.append(meterLabel, meterReadout);

  const progressTrack = createEl(doc, 'div', {
    role: 'progressbar',
    'data-testid': 'stepup-progress',
    'aria-label': 'Verification hold progress',
    'aria-valuemin': '0',
    'aria-valuemax': String(holdTargetMs),
    'aria-valuenow': '0',
    class: 'botguard-challenge-progress',
  });

  const progressFill = createEl(doc, 'div', {
    class: 'botguard-challenge-progress-fill',
  });
  progressTrack.appendChild(progressFill);

  const holdBtn = createEl(
    doc,
    'button',
    {
      type: 'button',
      class: 'botguard-challenge-hold-btn',
      'data-testid': 'stepup-hold-btn',
      'aria-label': `Press and hold to verify (${secs} seconds)`,
    },
    'Press and Hold to Verify',
  );

  const kbAltBtn = createEl(
    doc,
    'button',
    {
      type: 'button',
      class: 'botguard-challenge-kb-btn',
      'data-testid': 'stepup-kb-btn',
      'aria-label':
        'Use Keyboard Single-Press Verify (Keyboard accessible verification alternative)',
    },
    'Use Keyboard Single-Press Verify',
  );

  const footerRow = createEl(doc, 'div', { class: 'botguard-challenge-footer' });

  const statusLive = createEl(
    doc,
    'div',
    {
      role: 'status',
      'aria-live': 'polite',
      'data-testid': 'stepup-status',
      class: 'botguard-challenge-status',
    },
    '',
  );

  const cancelBtn = createEl(
    doc,
    'button',
    {
      type: 'button',
      class: 'botguard-challenge-cancel-btn',
      'data-testid': 'stepup-cancel-btn',
      'aria-label': 'Cancel verification',
    },
    'Cancel',
  );

  footerRow.append(statusLive, cancelBtn);
  dialog.append(title, desc, meterRow, progressTrack, holdBtn, kbAltBtn, footerRow);
  backdrop.appendChild(dialog);
  ctx.container.appendChild(backdrop);

  if (!reducedMotion) {
    gsap.fromTo(
      dialog,
      { y: 8, scale: 0.985 },
      { y: 0, scale: 1, duration: 0.18, ease: 'power2.out' },
    );
  }

  let holdStart: number | null = null;
  let holdReached = false;
  let kbAutoTimer: ReturnType<typeof setTimeout> | null = null;
  let progressTimer: ReturnType<typeof setInterval> | null = null;
  let expiryTimer: ReturnType<typeof setTimeout> | null = null;
  let finished = false;

  const isTrustedOk = (event: Event): boolean => event.isTrusted !== false;

  const clearTimers = (): void => {
    if (kbAutoTimer !== null) {
      clearTimeout(kbAutoTimer);
      kbAutoTimer = null;
    }
    if (progressTimer !== null) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
    if (expiryTimer !== null) {
      clearTimeout(expiryTimer);
      expiryTimer = null;
    }
    gsap.killTweensOf(progressFill);
    gsap.killTweensOf(dialog);
  };

  const setProgress = (elapsedMs: number, animateReset = false): void => {
    const clamped = Math.min(holdTargetMs, Math.max(0, Math.round(elapsedMs)));
    const pct = Math.min(100, Math.round((clamped / holdTargetMs) * 100));
    progressTrack.setAttribute('aria-valuenow', String(clamped));
    meterReadout.textContent = `${(clamped / 1000).toFixed(1)}s / ${secs}s`;
    progressFill.setAttribute('data-complete', clamped >= holdTargetMs ? 'true' : 'false');

    if (animateReset && !reducedMotion) {
      gsap.to(progressFill, { width: `${pct}%`, duration: 0.2, ease: 'power2.out' });
    } else {
      gsap.killTweensOf(progressFill);
      progressFill.style.width = `${pct}%`;
    }
  };

  const beginHold = (event: Event): void => {
    if (finished || !isTrustedOk(event) || holdStart !== null) return;
    holdStart = round1(Math.max(0, now()));
    holdReached = false;
    holdBtn.setAttribute('data-holding', 'true');
    holdBtn.removeAttribute('data-ready');
    statusLive.textContent = 'Holding… keep pressing.';
    holdBtn.textContent = 'Keep Holding…';
    holdBtn.setAttribute('aria-label', 'Keep Holding…');
    setProgress(0);

    progressTimer = setInterval(() => {
      if (holdStart === null) return;
      const elapsed = Math.max(0, now() - holdStart);
      setProgress(elapsed);
      if (elapsed >= holdTargetMs && !holdReached) {
        holdReached = true;
        holdBtn.setAttribute('data-ready', 'true');
        statusLive.textContent = 'Hold complete. Release to finish.';
        holdBtn.textContent = 'Release to Complete';
        holdBtn.setAttribute('aria-label', 'Release to Complete');
      }
    }, 30);
  };

  const finishHold = (event: Event): void => {
    if (finished || !isTrustedOk(event) || holdStart === null) return;
    const startMs = holdStart;
    const endMs = round1(Math.max(startMs, now()));
    const elapsed = endMs - startMs;
    holdStart = null;
    holdBtn.removeAttribute('data-holding');
    holdBtn.removeAttribute('data-ready');

    if (progressTimer !== null) {
      clearInterval(progressTimer);
      progressTimer = null;
    }

    if (elapsed >= holdTargetMs) {
      finished = true;
      clearTimers();
      setProgress(holdTargetMs);
      statusLive.textContent = 'Verification complete.';
      ctx.complete({ holdStartMs: startMs, holdEndMs: endMs });
    } else {
      setProgress(0, true);
      holdBtn.textContent = 'Press and Hold to Verify';
      holdBtn.setAttribute('aria-label', `Press and hold to verify (${secs} seconds)`);
      statusLive.textContent = `Released too early (${Math.round(elapsed)} ms). Please hold for ${secs} s.`;
    }
  };

  const onHoldKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      beginHold(event);
    }
  };

  const onHoldKeyUp = (event: KeyboardEvent): void => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      finishHold(event);
    }
  };

  const onKbAltClick = (event: Event): void => {
    if (finished || !isTrustedOk(event) || kbAutoTimer !== null) return;
    const startMs = round1(Math.max(0, now()));
    holdStart = startMs;
    kbAltBtn.setAttribute('disabled', 'true');
    holdBtn.setAttribute('disabled', 'true');
    statusLive.textContent = 'Verifying via keyboard accessibility path…';
    setProgress(holdTargetMs * 0.5);

    kbAutoTimer = setTimeout(() => {
      if (finished) return;
      finished = true;
      clearTimers();
      const endMs = round1(Math.max(startMs + holdTargetMs, now()));
      setProgress(holdTargetMs);
      statusLive.textContent = 'Verification complete.';
      ctx.complete({ holdStartMs: startMs, holdEndMs: endMs });
    }, holdTargetMs);
  };

  const onKbAltKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      onKbAltClick(event);
    }
  };

  const onCancelClick = (): void => {
    if (finished) return;
    finished = true;
    clearTimers();
    ctx.cancel('user_cancelled');
  };

  const focusableButtons = [holdBtn, kbAltBtn, cancelBtn];

  const onDocKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && !finished) {
      finished = true;
      clearTimers();
      ctx.cancel('escape_pressed');
      return;
    }
    if (event.key === 'Tab' && !finished) {
      const enabledBtns = focusableButtons.filter((b) => !b.hasAttribute('disabled'));
      if (enabledBtns.length === 0) return;
      const activeIdx = enabledBtns.indexOf(doc.activeElement as HTMLButtonElement);
      event.preventDefault();
      if (event.shiftKey) {
        const prevIdx = activeIdx <= 0 ? enabledBtns.length - 1 : activeIdx - 1;
        enabledBtns[prevIdx]?.focus();
      } else {
        const nextIdx = activeIdx < 0 || activeIdx >= enabledBtns.length - 1 ? 0 : activeIdx + 1;
        enabledBtns[nextIdx]?.focus();
      }
    }
  };

  holdBtn.addEventListener('mousedown', beginHold);
  holdBtn.addEventListener('mouseup', finishHold);
  holdBtn.addEventListener('touchstart', beginHold, { passive: true });
  holdBtn.addEventListener('touchend', finishHold, { passive: true });
  holdBtn.addEventListener('keydown', onHoldKeyDown);
  holdBtn.addEventListener('keyup', onHoldKeyUp);
  kbAltBtn.addEventListener('click', onKbAltClick);
  kbAltBtn.addEventListener('keydown', onKbAltKeyDown);
  cancelBtn.addEventListener('click', onCancelClick);
  doc.addEventListener('keydown', onDocKeyDown);

  if (ctx.challenge.expires_in > 0) {
    expiryTimer = setTimeout(() => {
      if (!finished) {
        finished = true;
        clearTimers();
        ctx.cancel('challenge_expired');
      }
    }, ctx.challenge.expires_in * 1000);
  }

  try {
    holdBtn.focus();
  } catch {
    /* ignore focus errors in headless environments */
  }

  return () => {
    finished = true;
    clearTimers();
    holdBtn.removeEventListener('mousedown', beginHold);
    holdBtn.removeEventListener('mouseup', finishHold);
    holdBtn.removeEventListener('touchstart', beginHold);
    holdBtn.removeEventListener('touchend', finishHold);
    holdBtn.removeEventListener('keydown', onHoldKeyDown);
    holdBtn.removeEventListener('keyup', onHoldKeyUp);
    kbAltBtn.removeEventListener('click', onKbAltClick);
    kbAltBtn.removeEventListener('keydown', onKbAltKeyDown);
    cancelBtn.removeEventListener('click', onCancelClick);
    doc.removeEventListener('keydown', onDocKeyDown);
    backdrop.remove();
    try {
      if (previousActive && previousActive.isConnected) {
        previousActive.focus();
      }
    } catch {
      /* ignore focus restore errors */
    }
  };
}

export const portalChallengeHandler: ChallengeHandler = createChallengeHandler({
  renderer: civicPressHoldRenderer,
});
