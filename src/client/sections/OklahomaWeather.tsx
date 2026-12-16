import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import AcUnit from '@mui/icons-material/AcUnitRounded';
import Terrain from '@mui/icons-material/TerrainRounded';
import Thunderstorm from '@mui/icons-material/ThunderstormRounded';
import WbSunny from '@mui/icons-material/WbSunnyRounded';
import { Reveal } from '../components/Reveal';
import { Section } from '../components/Section';
import { SectionHeading } from '../components/SectionHeading';
import { useLanguage } from '../prefs/language';
import { brand } from '../theme/tokens';

const ICONS = [<Terrain key="a" />, <AcUnit key="b" />, <Thunderstorm key="c" />, <WbSunny key="d" />];

/** Local knowledge, stated plainly: why Oklahoma conditions matter for each trade. */
export const OklahomaWeather = () => {
  const { t } = useLanguage();
  return (
    <Section id="oklahoma" labelledBy="okc-title">
      <SectionHeading id="okc-title" eyebrow={t.okc.eyebrow} title={t.okc.title} />
      <Grid container spacing={2.5}>
        {t.okc.items.map((item, index) => (
          <Grid key={item.title} size={{ xs: 12, sm: 6, md: 3 }}>
            <Reveal delay={index * 80}>
              <Box sx={{ position: 'relative', overflow: 'hidden', height: '100%', p: 3, pt: 4, borderRadius: '20px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <Box aria-hidden="true" sx={{ position: 'absolute', insetInline: 0, top: 0, height: 6, bgcolor: brand.gold }} />
                <Box aria-hidden="true" sx={{ color: 'warning.main', display: 'flex', mb: 1.5, '& svg': { fontSize: 40 } }}>{ICONS[index]}</Box>
                <Typography variant="h5" component="h3" sx={{ mb: 1 }}>{item.title}</Typography>
                <Typography sx={{ color: 'text.secondary' }}>{item.body}</Typography>
              </Box>
            </Reveal>
          </Grid>
        ))}
      </Grid>
    </Section>
  );
};
