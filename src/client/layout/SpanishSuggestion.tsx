import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import Close from '@mui/icons-material/CloseRounded';
import { useState } from 'react';
import { pickLanguage } from '../../shared/i18n';
import { LANGUAGE_STORAGE_KEY, useLanguage } from '../prefs/language';
import { readStorage, writeStorage } from '../prefs/storage';
import { useHydrated } from '../ssr';
import { brand } from '../theme/tokens';

/**
 * A phone set to Spanish that lands on an English page gets an offer, never an automatic redirect:
 * search engines and shared links keep the page they asked for. Floating, so nothing on the page moves.
 * The text is always Spanish: it is meant for people who read Spanish.
 */
export const SpanishSuggestion = () => {
  const { language, setLanguage } = useLanguage();
  const hydrated = useHydrated();
  const [dismissed, setDismissed] = useState(false);
  const open =
    hydrated &&
    !dismissed &&
    language === 'en' &&
    readStorage('localStorage', LANGUAGE_STORAGE_KEY) === null &&
    pickLanguage(navigator.languages ?? [navigator.language]) === 'es';

  const dismiss = () => {
    writeStorage('localStorage', LANGUAGE_STORAGE_KEY, 'en');
    setDismissed(true);
  };

  return (
    <Snackbar open={open} anchorOrigin={{ vertical: 'top', horizontal: 'center' }} sx={{ top: { xs: 84, md: 96 } }}>
      <Paper
        lang="es"
        role="region"
        aria-label="Español"
        elevation={8}
        sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: 2.5, pr: 1, py: 1, bgcolor: brand.navy, color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}
      >
        <Typography sx={{ fontWeight: 700, fontSize: '1.15rem' }}>¿Prefiere español?</Typography>
        <Button
          variant="contained"
          onClick={() => {
            setDismissed(true);
            setLanguage('es');
          }}
          sx={{ minHeight: 48, whiteSpace: 'nowrap' }}
        >
          Ver en español
        </Button>
        <IconButton onClick={dismiss} aria-label="No, gracias" sx={{ color: '#fff', width: 48, height: 48 }}>
          <Close />
        </IconButton>
      </Paper>
    </Snackbar>
  );
};
