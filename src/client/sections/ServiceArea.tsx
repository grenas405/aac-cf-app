import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LocationOn from '@mui/icons-material/LocationOnRounded';
import { CITY_NAMES } from '../../shared/cities';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { useLanguage } from '../prefs/language';
import { brand } from '../theme/tokens';

export const ServiceArea = () => {
  const { t } = useLanguage();
  return (
    <Box component="section" id="area" aria-labelledby="area-title" sx={{ position: 'relative', color: '#fff', bgcolor: brand.navyDeep, overflow: 'hidden' }}>
      <Box sx={{ position: 'absolute', inset: 0, '& picture, & img': { width: '100%', height: '100%' } }}>
        <ResponsiveImage name="okc-metro-banner" alt={t.area.imageAlt} sizes="100vw" width={1344} height={756} sx={{ objectPosition: 'center 30%' }} />
      </Box>
      <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(12,27,40,0.92) 0%, rgba(12,27,40,0.7) 50%, rgba(12,27,40,0.94) 100%)' }} />
      <Container maxWidth="lg" sx={{ position: 'relative', py: { xs: 9, md: 14 } }}>
        <Typography variant="overline" component="p" sx={{ color: brand.gold }}>{t.area.eyebrow}</Typography>
        <Typography id="area-title" variant="h2" sx={{ maxWidth: '20ch', mt: 1 }}>{t.area.title}</Typography>
        <Stack component="ul" direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.25, listStyle: 'none', p: 0, m: 0, mt: 4, maxWidth: 900 }}>
          {Object.values(CITY_NAMES).map((city) => (
            <Box
              component="li"
              key={city}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 2, minHeight: 48, borderRadius: 999, bgcolor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.28)', fontWeight: 700, fontSize: '1.1rem', backdropFilter: 'blur(4px)' }}
            >
              <LocationOn aria-hidden="true" sx={{ color: brand.crimsonLight, fontSize: 22 }} />
              {city}
            </Box>
          ))}
        </Stack>
        <Typography sx={{ mt: 4, fontSize: '1.25rem', color: 'rgba(255,255,255,0.9)' }}>{t.area.subtitle}</Typography>
      </Container>
    </Box>
  );
};
