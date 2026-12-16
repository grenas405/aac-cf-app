import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-700.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { LanguageProvider } from './prefs/language';
import { createAppTheme } from './theme/createAppTheme';

const theme = createAppTheme();
const container = document.getElementById('root');

if (container) {
  createRoot(container).render(
    <StrictMode>
      <ThemeProvider theme={theme} defaultMode="dark" modeStorageKey="aac-mode" disableTransitionOnChange>
        <CssBaseline enableColorScheme />
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </ThemeProvider>
    </StrictMode>,
  );
} else {
  // index.html is missing #root: fail loudly in the console rather than silently.
  console.error('All Around Construction: #root element not found; the app cannot start.');
}
