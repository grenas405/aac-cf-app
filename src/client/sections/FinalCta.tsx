import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import Phone from '@mui/icons-material/PhoneRounded';
import { phoneLabel, telHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref } from '../routing/routes';
import { brand } from '../theme/tokens';

export const FinalCta = () => {
  const { t, language } = useLanguage();
  const tel = telHref();
  return (
    <Box
      component="section"
      aria-labelledby="cta-title"
      sx={{ color: '#fff', py: { xs: 8, md: 10 }, background: `linear-gradient(120deg, ${brand.crimsonHover} 0%, ${brand.crimson} 40%, #8E1019 100%)` }}
    >
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
          <Box>
            <Typography id="cta-title" variant="h2" sx={{ maxWidth: '20ch' }}>{t.cta.title}</Typography>
            <Typography sx={{ mt: 1.5, fontSize: '1.3rem', color: 'rgba(255,255,255,0.92)' }}>{t.cta.subtitle}</Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexShrink: 0 }}>
            <Button
              href={estimateHref(language)}
              onClick={linkHandler(estimateHref(language))}
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              sx={{ bgcolor: '#fff', color: brand.navy, minHeight: 68, fontSize: '1.3rem', '&:hover': { bgcolor: '#F1F4F7' } }}
            >
              {t.cta.button}
            </Button>
            {tel ? (
              <Button href={tel} variant="outlined" size="large" startIcon={<Phone />} sx={{ color: '#fff', borderColor: '#fff', borderWidth: 2, minHeight: 68 }}>
                {phoneLabel()}
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};
