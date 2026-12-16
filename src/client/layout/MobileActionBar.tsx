import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Assignment from '@mui/icons-material/AssignmentTurnedInRounded';
import Phone from '@mui/icons-material/PhoneRounded';
import WhatsApp from '@mui/icons-material/WhatsApp';
import { telHref, whatsappHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref } from '../routing/routes';
import { brand } from '../theme/tokens';

/** Thumb-zone actions on phones: always one tap away from calling or booking. */
export const MobileActionBar = () => {
  const { t, language } = useLanguage();
  const tel = telHref();
  const whatsapp = whatsappHref();
  return (
    <Paper
      component="nav"
      aria-label={t.nav.estimate}
      elevation={8}
      square
      sx={{
        display: { xs: 'block', md: 'none' },
        position: 'fixed',
        insetInline: 0,
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        bgcolor: brand.navy,
        borderTop: '1px solid rgba(255,255,255,0.12)',
        px: 1.5,
        pt: 1.25,
        pb: 'calc(10px + env(safe-area-inset-bottom))',
      }}
    >
      <Stack direction="row" spacing={1.25}>
        {tel ? (
          <Button href={tel} variant="outlined" size="large" startIcon={<Phone />} sx={{ flex: 1, color: '#fff', borderColor: 'rgba(255,255,255,0.6)', borderWidth: 2 }}>
            {t.nav.call}
          </Button>
        ) : null}
        {whatsapp ? (
          <Button href={whatsapp} target="_blank" rel="noopener noreferrer" variant="outlined" size="large" aria-label="WhatsApp" sx={{ minWidth: 64, color: '#fff', borderColor: 'rgba(255,255,255,0.6)', borderWidth: 2 }}>
            <WhatsApp />
          </Button>
        ) : null}
        <Button
          href={estimateHref(language)}
          onClick={linkHandler(estimateHref(language))}
          variant="contained"
          size="large"
          startIcon={<Assignment />}
          sx={{ flex: tel ? 1.4 : 1 }}
        >
          {t.nav.estimate}
        </Button>
      </Stack>
    </Paper>
  );
};
