import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import type { Language } from '../../shared/appointment';
import { useLanguage } from '../prefs/language';

const OPTIONS: ReadonlyArray<{ readonly value: Language; readonly short: string; readonly name: string }> = [
  { value: 'en', short: 'EN', name: 'English' },
  { value: 'es', short: 'ES', name: 'Español' },
];

/** Two big always-visible buttons; each is labelled in its own language so anyone can find theirs. */
export const LanguageToggle = () => {
  const { language, setLanguage, t } = useLanguage();
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={language}
      aria-label={t.nav.language}
      onChange={(_event, next: Language | null) => {
        if (next) setLanguage(next);
      }}
      sx={{
        bgcolor: 'rgba(255,255,255,0.06)',
        '& .MuiToggleButton-root': {
          color: 'rgba(255,255,255,0.85)',
          borderColor: 'rgba(255,255,255,0.35)',
          px: { xs: 1.25, sm: 1.75 },
          minWidth: { xs: 50, sm: 56 },
        },
        '& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover': {
          color: '#fff',
          bgcolor: 'primary.main',
          borderColor: 'primary.main',
        },
      }}
    >
      {OPTIONS.map((option) => (
        // Accessible name starts with the visible text (WCAG 2.5.3) and adds the full language name.
        <ToggleButton key={option.value} value={option.value} lang={option.value} aria-label={`${option.short}, ${option.name}`}>
          {option.short}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};
