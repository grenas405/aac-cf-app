import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { StrictMode } from 'react';
import { App } from './App';
import { LanguageProvider } from './prefs/language';
import { ServerLocation } from './ssr';
import { createAppTheme } from './theme/createAppTheme';

const theme = createAppTheme();

/** The whole app. `location` is set only when prerendering at build time. */
export const Root = ({ location = null }: { readonly location?: string | null }) => (
  <StrictMode>
    <ServerLocation value={location}>
      <ThemeProvider theme={theme} defaultMode="dark" modeStorageKey="aac-mode" disableTransitionOnChange>
        <CssBaseline enableColorScheme />
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </ThemeProvider>
    </ServerLocation>
  </StrictMode>
);
