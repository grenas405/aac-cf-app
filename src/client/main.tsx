import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-700.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { LANGUAGE_STORAGE_KEY } from './prefs/language';
import { readStorage } from './prefs/storage';
import { languageRedirect } from './routing/routes';
import { Root } from './Root';

const start = (): void => {
  const container = document.getElementById('root');
  if (!container) {
    // index.html is missing #root: fail loudly in the console rather than silently.
    console.error('All Around Construction: #root element not found; the app cannot start.');
    return;
  }
  // Prerendered pages are hydrated; the owner dashboard shell starts empty and renders fresh.
  if (container.hasChildNodes()) hydrateRoot(container, <Root />);
  else createRoot(container).render(<Root />);
};

// An old ?lang= link or a saved language choice can point at the other language's URL.
const target = languageRedirect({
  pathname: window.location.pathname,
  search: window.location.search,
  stored: readStorage('localStorage', LANGUAGE_STORAGE_KEY),
});
if (target === null) {
  start();
} else if (new URL(target, window.location.origin).pathname === window.location.pathname) {
  window.history.replaceState(null, '', `${target}${window.location.hash}`); // Only tidy the address.
  start();
} else {
  window.location.replace(`${target}${window.location.hash}`); // That page is prerendered in the right language.
}
