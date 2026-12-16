import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Assignment from '@mui/icons-material/AssignmentRounded';
import CleaningServices from '@mui/icons-material/CleaningServicesRounded';
import HomeWork from '@mui/icons-material/HomeWorkRounded';
import { Reveal } from '../components/Reveal';
import { Section } from '../components/Section';
import { SectionHeading } from '../components/SectionHeading';
import { useLanguage } from '../prefs/language';
import { fonts } from '../theme/tokens';

const ICONS = [<Assignment key="a" />, <HomeWork key="b" />, <CleaningServices key="c" />];

export const HowItWorks = () => {
  const { t } = useLanguage();
  return (
    <Section id="how" labelledBy="how-title">
      <SectionHeading id="how-title" eyebrow={t.how.eyebrow} title={t.how.title} />
      <Grid component="ol" container spacing={3} sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {t.how.steps.map((step, index) => (
          <Grid component="li" key={step.title} size={{ xs: 12, md: 4 }}>
            <Reveal delay={index * 100}>
              <Box sx={{ height: '100%', p: { xs: 3, md: 4 }, borderRadius: '20px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', position: 'relative' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    aria-hidden="true"
                    sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'primary.main', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: fonts.display, fontWeight: 700, fontSize: '2.1rem', flexShrink: 0 }}
                  >
                    {index + 1}
                  </Box>
                  <Box aria-hidden="true" sx={{ color: 'secondary.main', display: 'flex', '& svg': { fontSize: 40 } }}>{ICONS[index]}</Box>
                </Box>
                <Typography variant="h4" component="h3" sx={{ mb: 1 }}>{step.title}</Typography>
                <Typography sx={{ color: 'text.secondary' }}>{step.body}</Typography>
              </Box>
            </Reveal>
          </Grid>
        ))}
      </Grid>
    </Section>
  );
};
