import { alpha, createTheme } from '@mui/material'

/**
 * Visual language: security printing. TraceGuard fights counterfeits, so the interface borrows
 * from banknotes and passports: deep security-ink navy, fine guilloche line-work, engraved seals.
 */
export const INK = '#13233F'
export const TEAL = '#0E7C74'
export const PAPER = '#F3F6F5'
export const LINE = '#D7DFDC'
export const MONO = '"JetBrains Mono", ui-monospace, "Cascadia Mono", Consolas, monospace'

export const VERDICT_COLOR = {
  AUTHENTIC: '#1F8A4C',
  SUSPECT: '#C77700',
  COUNTERFEIT: '#C0263F',
} as const

const SANS = '"Archivo", "Segoe UI", system-ui, sans-serif'

export const theme = createTheme({
  palette: {
    primary: { main: TEAL, contrastText: '#fff' },
    secondary: { main: INK },
    success: { main: VERDICT_COLOR.AUTHENTIC },
    warning: { main: VERDICT_COLOR.SUSPECT, contrastText: '#fff' },
    error: { main: VERDICT_COLOR.COUNTERFEIT },
    background: { default: PAPER, paper: '#FFFFFF' },
    text: { primary: INK, secondary: '#52607A' },
    divider: LINE,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: SANS,
    h3: { fontWeight: 800, fontStretch: '112%', letterSpacing: '-0.02em', lineHeight: 1.08 },
    h4: { fontWeight: 750, fontStretch: '108%', letterSpacing: '-0.015em', lineHeight: 1.15 },
    h5: { fontWeight: 700, fontStretch: '104%', letterSpacing: '-0.01em' },
    h6: { fontWeight: 700, fontSize: '1.05rem', letterSpacing: '-0.005em' },
    subtitle1: { fontWeight: 600 },
    body1: { lineHeight: 1.6 },
    body2: { lineHeight: 1.55 },
    button: { textTransform: 'none', fontWeight: 650, letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { WebkitFontSmoothing: 'antialiased' },
        '::selection': { background: alpha(TEAL, 0.22) },
        ':focus-visible': { outline: `2px solid ${TEAL}`, outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: { borderColor: LINE },
        elevation0: { border: `1px solid ${LINE}`, boxShadow: `0 1px 0 ${alpha(INK, 0.04)}` },
      },
    },
    MuiCard: { defaultProps: { elevation: 0 } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, paddingInline: 18 },
        sizeLarge: { paddingBlock: 11 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#fff',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: '#C3CECA' },
        },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 999, fontWeight: 600 } } },
    MuiAlert: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: 8,
          alignItems: 'flex-start',
          border: `1px solid ${alpha(
            { error: VERDICT_COLOR.COUNTERFEIT, warning: VERDICT_COLOR.SUSPECT, success: VERDICT_COLOR.AUTHENTIC, info: TEAL }[ownerState.severity ?? 'success'],
            0.25,
          )}`,
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 650, color: '#52607A', backgroundColor: '#F8FAF9', borderBottomColor: LINE },
        root: { borderBottomColor: '#E6ECEA' },
      },
    },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 650 } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: INK, fontSize: '0.8rem' } } },
  },
})
