/**
 * Design tokens for Option 1: "Civic Ledger & Telemetry Bench".
 *
 * Implements a three-layer token contract:
 *  - Civic Ledger (`portal/`): warm mineral paper + Newsreader display serif + mineral spruce CTA.
 *  - Telemetry Bench (`dashboard/`): cool graphite panels + Plus Jakarta Sans + JetBrains Mono.
 *  - Semantic status palette: restrained emerald (`allow`), warm ochre (`challenge`),
 *    and muted oxide crimson (`deny`).
 *
 * Backward-compatible `SUPABASE_*` exports are preserved for `dashboard/index.ts` consumers.
 */
import type { CSSProperties } from 'react';

export const CIVIC_LEDGER_PALETTE = {
  light: {
    canvas: '#f6f6f3',
    surface: '#ffffff',
    well: '#ecece7',
    border: '#d5d6cf',
    borderStrong: '#b5b8ae',
    ink: '#141817',
    inkSecondary: '#2a302e',
    inkMuted: '#525856',
    cta: '#0f4c3a',
    ctaHover: '#0a382a',
    ctaForeground: '#ffffff',
    ring: '#0f6e52',
  },
  dark: {
    canvas: '#111514',
    surface: '#181e1c',
    well: '#202825',
    border: '#2e3835',
    borderStrong: '#43524d',
    ink: '#eef1ef',
    inkSecondary: '#d4dcd8',
    inkMuted: '#a3ada9',
    cta: '#34b38a',
    ctaHover: '#4bc69e',
    ctaForeground: '#081c15',
    ring: '#4bc69e',
  },
} as const;

export const TELEMETRY_BENCH_PALETTE = {
  light: {
    canvas: '#f4f5f7',
    panel: '#ffffff',
    well: '#ebeef2',
    border: '#d8dce3',
    borderStrong: '#b9c0cc',
    ink: '#11151c',
    inkSecondary: '#252c38',
    inkMuted: '#555e6d',
    accent: '#1e293b',
  },
  dark: {
    canvas: '#0d1015',
    panel: '#141820',
    well: '#1b202b',
    border: '#283040',
    borderStrong: '#3a465c',
    ink: '#ebeef5',
    inkSecondary: '#cbd3e1',
    inkMuted: '#949fb1',
    accent: '#e2e8f0',
  },
} as const;

export const SEMANTIC_STATUS_PALETTE = {
  allow: {
    lightFg: '#0d7a52',
    lightBg: '#e8f6f0',
    lightBorder: '#9ed9c2',
    darkFg: '#46c996',
    darkBg: '#112920',
    darkBorder: '#215440',
    chartFill: '#18865e',
  },
  challenge: {
    lightFg: '#9a5b06',
    lightBg: '#fef5e6',
    lightBorder: '#e9c483',
    darkFg: '#f0b44c',
    darkBg: '#2b200e',
    darkBorder: '#5c4318',
    chartFill: '#c97d12',
  },
  deny: {
    lightFg: '#ac2432',
    lightBg: '#fcecee',
    lightBorder: '#e6a8af',
    darkFg: '#f27481',
    darkBg: '#2d1418',
    darkBorder: '#5e262e',
    chartFill: '#c23442',
  },
  blockedApi: {
    chartFill: '#475569',
  },
} as const;

export const SUPABASE_COLORS = {
  primary: '#18865e',
  primaryDeep: '#0f4c3a',
  primaryText: '#0d7a52',
  primarySoft: '#9ed9c2',
  ink: '#11151c',
  inkSecondary: '#252c38',
  inkMute: '#555e6d',
  inkMute2: '#949fb1',
  inkFaint: '#d8dce3',
  onPrimary: '#ffffff',
  onDark: '#ebeef5',
  canvas: '#ffffff',
  canvasSoft: '#f4f5f7',
  canvasNight: '#141820',
  canvasNightSoft: '#1b202b',
  hairline: '#d8dce3',
  hairlineStrong: '#b9c0cc',
  hairlineCool: '#e3e7ed',
  hairlineCool2: '#ebeef2',
  hairlineCool3: '#d8dce3',
  accentYellow: '#c97d12',
  accentTomato: '#c23442',
  accentSlate: '#475569',
  accentCrimson: '#ac2432',
} as const;

export const SUPABASE_FONTS = {
  display: "'Newsreader', Georgia, Cambria, 'Times New Roman', serif",
  sans: "'Plus Jakarta Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
} as const;

export const SUPABASE_RADII = {
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '10px',
  xl: '14px',
  full: '9999px',
} as const;

export const SUPABASE_SPACING = {
  xxs: '2px',
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  xxl: '32px',
  huge: '64px',
} as const;

export const SUPABASE_TYPOGRAPHY: Record<string, CSSProperties> = {
  displayLg: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '30px',
    fontWeight: 600,
    lineHeight: 1.15,
    letterSpacing: '-0.025em',
    fontVariantNumeric: 'tabular-nums',
  },
  displayMd: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '22px',
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: '-0.02em',
  },
  headingLg: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '17px',
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: '-0.01em',
  },
  headingMd: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '15px',
    fontWeight: 600,
    lineHeight: 1.4,
    letterSpacing: '-0.005em',
  },
  bodyMd: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: 1.55,
  },
  buttonMd: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '13px',
    fontWeight: 600,
    lineHeight: 1.2,
  },
  caption: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '13px',
    fontWeight: 400,
    lineHeight: 1.5,
  },
  micro: {
    fontFamily: SUPABASE_FONTS.sans,
    fontSize: '12px',
    fontWeight: 500,
    lineHeight: 1.45,
  },
  code: {
    fontFamily: SUPABASE_FONTS.mono,
    fontSize: '12.5px',
    fontWeight: 400,
    lineHeight: 1.55,
    fontVariantNumeric: 'tabular-nums',
  },
};

export const SUPABASE_COMPONENTS = {
  buttonPrimaryGreen: {
    ...SUPABASE_TYPOGRAPHY.buttonMd,
    backgroundColor: SUPABASE_COLORS.primaryDeep,
    color: SUPABASE_COLORS.onPrimary,
    borderRadius: SUPABASE_RADII.sm,
    padding: '8px 14px',
    border: `1px solid ${SUPABASE_COLORS.primaryDeep}`,
    cursor: 'pointer',
  } satisfies CSSProperties,
  buttonSecondaryOutline: {
    ...SUPABASE_TYPOGRAPHY.buttonMd,
    backgroundColor: SUPABASE_COLORS.canvas,
    color: SUPABASE_COLORS.ink,
    borderRadius: SUPABASE_RADII.sm,
    padding: '8px 14px',
    border: `1px solid ${SUPABASE_COLORS.hairlineStrong}`,
    cursor: 'pointer',
  } satisfies CSSProperties,
  textInput: {
    ...SUPABASE_TYPOGRAPHY.bodyMd,
    backgroundColor: SUPABASE_COLORS.canvas,
    color: SUPABASE_COLORS.ink,
    borderRadius: SUPABASE_RADII.sm,
    padding: '8px 12px',
    border: `1px solid ${SUPABASE_COLORS.hairlineStrong}`,
  } satisfies CSSProperties,
  cardFeatureLight: {
    backgroundColor: SUPABASE_COLORS.canvas,
    color: SUPABASE_COLORS.ink,
    borderRadius: SUPABASE_RADII.lg,
    padding: '20px',
    border: `1px solid ${SUPABASE_COLORS.hairline}`,
  } satisfies CSSProperties,
} as const;
