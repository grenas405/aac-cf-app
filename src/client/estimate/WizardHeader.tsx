import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { interpolate } from '../../shared/i18n';
import { useLanguage } from '../prefs/language';
import { STEPS } from './wizard';

/** Page title and progress. Also shown on its own while the form's code loads. */
export const WizardHeader = ({ step }: { readonly step: number }) => {
  const { t } = useLanguage();
  const label = interpolate(t.wizard.stepOf, { current: step + 1, total: STEPS.length });
  return (
    <>
      <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Typography component="h1" variant="overline" sx={{ color: 'secondary.main', fontSize: '1.15rem' }}>
          {t.wizard.pageTitle}
        </Typography>
        <Typography sx={{ fontWeight: 700, fontSize: '1.2rem' }} aria-live="polite">
          {label}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={((step + 1) / STEPS.length) * 100}
        aria-label={label}
        sx={{ height: 12, borderRadius: '6px', mt: 1.5, mb: 4, bgcolor: 'divider', '& .MuiLinearProgress-bar': { borderRadius: '6px' } }}
      />
    </>
  );
};
