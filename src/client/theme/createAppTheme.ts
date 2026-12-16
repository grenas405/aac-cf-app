import { createTheme, type Theme } from '@mui/material/styles';
import { brand, fonts } from './tokens';

/**
 * Big, high-contrast, touch-first theme. Dark is the default scheme.
 * The scheme is applied with `<html data-color-scheme="dark|light">` (see public/theme-init.js).
 */
export const createAppTheme = (): Theme =>
  createTheme({
    cssVariables: { colorSchemeSelector: 'data-color-scheme' },
    defaultColorScheme: 'dark',
    colorSchemes: {
      dark: {
        palette: {
          primary: { main: brand.crimson, dark: brand.crimsonHover, light: brand.crimsonLight, contrastText: brand.white },
          secondary: { main: brand.steelLight, contrastText: brand.navyDeep },
          warning: { main: brand.gold },
          background: { default: brand.navyDeep, paper: brand.navy },
          text: { primary: '#F5F7FA', secondary: '#C5D1DC' },
          divider: 'rgba(255,255,255,0.14)',
          error: { main: '#FF8A80' },
          success: { main: '#7BD88F' },
        },
      },
      light: {
        palette: {
          primary: { main: brand.crimson, dark: brand.crimsonHover, light: brand.crimsonLight, contrastText: brand.white },
          secondary: { main: '#355B7D', contrastText: brand.white },
          warning: { main: '#A86500' },
          background: { default: brand.surfaceWarm, paper: brand.white },
          text: { primary: brand.navy, secondary: '#3D5166' },
          divider: 'rgba(18,32,45,0.14)',
          error: { main: '#B3261E' },
          success: { main: '#1E7B34' },
        },
      },
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: fonts.body,
      h1: { fontFamily: fonts.display, fontWeight: 700, fontSize: 'clamp(2.6rem, 8vw, 4.75rem)', lineHeight: 1.02, letterSpacing: '0.002em' },
      h2: { fontFamily: fonts.display, fontWeight: 700, fontSize: 'clamp(2.1rem, 5.5vw, 3.4rem)', lineHeight: 1.06 },
      h3: { fontFamily: fonts.display, fontWeight: 700, fontSize: 'clamp(1.7rem, 3.6vw, 2.2rem)', lineHeight: 1.12 },
      h4: { fontFamily: fonts.display, fontWeight: 700, fontSize: '1.6rem', lineHeight: 1.15 },
      h5: { fontWeight: 700, fontSize: '1.3rem', lineHeight: 1.3 },
      h6: { fontWeight: 700, fontSize: '1.15rem', lineHeight: 1.35 },
      subtitle1: { fontSize: '1.3rem', lineHeight: 1.5 },
      body1: { fontSize: '1.2rem', lineHeight: 1.6 },
      body2: { fontSize: '1.075rem', lineHeight: 1.55 },
      button: { fontSize: '1.15rem', fontWeight: 700, textTransform: 'none', letterSpacing: '0.01em' },
      overline: { fontFamily: fonts.display, fontWeight: 600, fontSize: '1.05rem', letterSpacing: '0.16em', lineHeight: 1.4 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { scrollPaddingTop: '88px', WebkitTextSizeAdjust: '100%' },
          '@media (prefers-reduced-motion: no-preference)': { html: { scrollBehavior: 'smooth' } },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              transitionDuration: '0.01ms !important',
            },
          },
          body: { overflowX: 'hidden' },
          'img, picture': { display: 'block', maxWidth: '100%' },
          ':focus-visible': { outline: `3px solid ${brand.gold}`, outlineOffset: '3px' },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { minHeight: 56, borderRadius: 14, paddingInline: 24, lineHeight: 1.2 },
          sizeLarge: { minHeight: 64, fontSize: '1.25rem', paddingInline: 28 },
          sizeSmall: { minHeight: 48, fontSize: '1rem' },
        },
      },
      MuiIconButton: { styleOverrides: { root: { minWidth: 48, minHeight: 48 } } },
      MuiToggleButton: {
        styleOverrides: { root: { minHeight: 48, minWidth: 56, fontWeight: 700, fontSize: '1.05rem', textTransform: 'none' } },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: { styleOverrides: { root: { borderRadius: 20 } } },
      MuiChip: { styleOverrides: { root: { height: 44, fontSize: '1.05rem', borderRadius: 22 }, label: { paddingInline: 14 } } },
      MuiInputBase: { styleOverrides: { input: { fontSize: '1.35rem' } } },
      MuiOutlinedInput: { styleOverrides: { input: { padding: '18px 16px' }, root: { borderRadius: 14 } } },
      MuiInputLabel: { styleOverrides: { root: { fontSize: '1.2rem' } } },
      MuiFormHelperText: { styleOverrides: { root: { fontSize: '1.05rem', marginInline: 2, marginTop: 8 } } },
      MuiAccordion: { styleOverrides: { root: { borderRadius: 16, '&::before': { display: 'none' } } } },
      MuiAccordionSummary: {
        styleOverrides: { root: { minHeight: 72, paddingInline: 20 }, content: { marginBlock: 18 } },
      },
      MuiAlert: { styleOverrides: { root: { fontSize: '1.1rem', alignItems: 'center', borderRadius: 14 } } },
      MuiLink: { defaultProps: { underline: 'always' } },
    },
  });
