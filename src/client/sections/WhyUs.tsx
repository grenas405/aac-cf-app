import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Forum from '@mui/icons-material/ForumRounded';
import Handyman from '@mui/icons-material/HandymanRounded';
import LocationCity from '@mui/icons-material/LocationCityRounded';
import Shield from '@mui/icons-material/VerifiedUserRounded';
import CleaningServices from '@mui/icons-material/CleaningServicesRounded';
import { business } from '../../shared/business';
import { Reveal } from '../components/Reveal';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { Section } from '../components/Section';
import { SectionHeading } from '../components/SectionHeading';
import { useLanguage } from '../prefs/language';

const ICONS = [<Forum key="a" />, <CleaningServices key="b" />, <Handyman key="c" />, <LocationCity key="d" />];

/** Credentials render only when real values exist in business.ts — nothing is assumed. */
const Credentials = () => {
  const { t, language } = useLanguage();
  const items = [
    business.insured ? t.why.insured : null,
    business.yearsInBusiness ? `${business.yearsInBusiness} ${t.why.years}` : null,
    business.licenseNote ? business.licenseNote[language] : null,
  ].filter((item): item is string => item !== null);
  if (items.length === 0) return null;
  return (
    <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1, mt: 3 }}>
      {items.map((item) => (
        <Chip key={item} icon={<Shield />} label={item} color="secondary" variant="outlined" />
      ))}
    </Stack>
  );
};

export const WhyUs = () => {
  const { t } = useLanguage();
  return (
    <Section id="why" labelledBy="why-title" tone="raised">
      <Grid container spacing={{ xs: 5, md: 8 }} sx={{ alignItems: 'center' }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Reveal>
            <Box sx={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 30px 60px -20px rgba(0,0,0,0.45)' }}>
              <ResponsiveImage name="about-team-trust" alt={t.why.imageAlt} sizes="(min-width: 900px) 560px, 100vw" sx={{ aspectRatio: '4 / 3' }} />
              <Box aria-hidden="true" sx={{ position: 'absolute', insetInline: 0, bottom: 0, height: 8, background: 'linear-gradient(90deg, #D81929, #EBA029, #5D82A3)' }} />
            </Box>
          </Reveal>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionHeading id="why-title" eyebrow={t.why.eyebrow} title={t.why.title} />
          <Stack component="ul" spacing={3} sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {t.why.points.map((point, index) => (
              <Box component="li" key={point.title} sx={{ display: 'flex', gap: 2 }}>
                <Box aria-hidden="true" sx={{ flexShrink: 0, width: 56, height: 56, borderRadius: '14px', display: 'grid', placeItems: 'center', bgcolor: 'rgba(93,130,163,0.18)', color: 'secondary.main', '& svg': { fontSize: 30 } }}>
                  {ICONS[index]}
                </Box>
                <Box>
                  <Typography variant="h5" component="h3">{point.title}</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{point.body}</Typography>
                </Box>
              </Box>
            ))}
          </Stack>
          <Credentials />
        </Grid>
      </Grid>
    </Section>
  );
};
