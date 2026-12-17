import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import CheckCircle from '@mui/icons-material/CheckCircleRounded';
import LocationOn from '@mui/icons-material/LocationOnRounded';
import Phone from '@mui/icons-material/PhoneRounded';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { phoneLabel, telHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref } from '../routing/routes';
import { brand, heroScrim } from '../theme/tokens';

/** First screen: what we do, where, and the one main action — readable in five seconds. */
export const Hero = () => {
  const { t, language } = useLanguage();
  const tel = telHref();
  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        bgcolor: brand.navyDeep,
        color: '#fff',
        minHeight: { xs: 'calc(100svh - 72px)', sm: 'min(78svh, 760px)', md: 'min(88vh, 860px)' },
        display: 'flex',
        alignItems: { xs: 'flex-end', sm: 'center' },
      }}
    >
      <Box sx={{ position: 'absolute', inset: 0, '& picture, & img': { width: '100%', height: '100%' } }}>
        <ResponsiveImage
          name="hero-okc-home"
          alt={t.hero.imageAlt}
          sizes="100vw"
          priority
          width={1440}
          height={810}
          sx={{ objectPosition: { xs: '65% center', sm: 'center' } }}
        />
      </Box>
      <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, background: { xs: heroScrim.mobile, sm: heroScrim.tablet, lg: heroScrim.desktop } }} />

      {/* Extra bottom space on phones so the fixed action bar never covers the main button. */}
      <Container
        maxWidth="lg"
        sx={{ position: 'relative', pt: { xs: 5, md: 10 }, pb: { xs: 'calc(108px + env(safe-area-inset-bottom))', md: 10 } }}
      >
        <Stack spacing={{ xs: 2.5, md: 3.5 }} sx={{ maxWidth: 680 }}>
          <Typography
            variant="overline"
            component="p"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: brand.gold, fontSize: { xs: '1rem', md: '1.15rem' } }}
          >
            <LocationOn aria-hidden="true" />
            {t.hero.eyebrow}
          </Typography>
          <Typography id="hero-title" variant="h1" sx={{ textWrap: 'balance', textShadow: '0 2px 24px rgba(0,0,0,0.35)' }}>
            {t.hero.title}
          </Typography>
          <Typography sx={{ fontSize: { xs: '1.25rem', md: '1.45rem' }, lineHeight: 1.5, color: 'rgba(255,255,255,0.92)', maxWidth: '40ch' }}>
            {t.hero.subtitle}
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
            <Button
              href={estimateHref(language)}
              onClick={linkHandler(estimateHref(language))}
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              sx={{ minHeight: 68, fontSize: '1.3rem', px: 4, boxShadow: '0 10px 30px rgba(216,25,41,0.35)' }}
            >
              {t.hero.cta}
            </Button>
            {tel ? (
              <Button
                href={tel}
                variant="outlined"
                size="large"
                startIcon={<Phone />}
                sx={{ minHeight: 68, color: '#fff', borderColor: 'rgba(255,255,255,0.7)', borderWidth: 2, '&:hover': { borderWidth: 2, borderColor: '#fff' } }}
              >
                {phoneLabel()}
              </Button>
            ) : null}
          </Stack>

          <Stack component="ul" direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: { xs: 1, sm: 1.5 }, listStyle: 'none', p: 0, m: 0 }}>
            {t.hero.chips.map((chip) => (
              <Box
                component="li"
                key={chip}
                lang={chip === 'Se habla español' ? 'es' : undefined}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.75,
                  py: 1,
                  borderRadius: 999,
                  bgcolor: 'rgba(12,27,40,0.6)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  backdropFilter: 'blur(6px)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                }}
              >
                <CheckCircle aria-hidden="true" sx={{ color: brand.gold, fontSize: 22 }} />
                {chip}
              </Box>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};
