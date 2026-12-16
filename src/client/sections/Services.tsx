import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import HelpOutline from '@mui/icons-material/HelpOutlineRounded';
import { useState } from 'react';
import { SERVICE_IDS, serviceImage, type ServiceId } from '../../shared/services';
import { Reveal } from '../components/Reveal';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { Section } from '../components/Section';
import { SectionHeading } from '../components/SectionHeading';
import { serviceIcon } from '../components/serviceIcons';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref } from '../routing/routes';
import { brand } from '../theme/tokens';
import { ServiceDialog } from './ServiceDialog';

const ServiceCard = ({ id, onOpen }: { readonly id: ServiceId; readonly onOpen: () => void }) => {
  const { t } = useLanguage();
  const copy = t.services.items[id];
  return (
    <Card elevation={0} sx={{ height: '100%', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
      <CardActionArea onClick={onOpen} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
        <Box sx={{ overflow: 'hidden', '& img': { transition: 'transform 500ms ease', aspectRatio: '4 / 3' }, '.MuiCardActionArea-root:hover & img': { transform: 'scale(1.04)' } }}>
          <ResponsiveImage name={serviceImage(id)} alt={copy.alt} sizes="(min-width: 1200px) 290px, (min-width: 600px) 50vw, 100vw" />
        </Box>
        <Box sx={{ p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', gap: 1, flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box aria-hidden="true" sx={{ display: 'flex', color: 'primary.main', '& svg': { fontSize: 32 } }}>{serviceIcon[id]}</Box>
            <Typography variant="h3" component="h3">{copy.title}</Typography>
          </Box>
          <Typography sx={{ color: 'text.secondary', flex: 1 }}>{copy.short}</Typography>
          <Typography component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 700, color: 'secondary.main', mt: 1 }}>
            {t.services.learn}
            <ArrowForward aria-hidden="true" fontSize="small" />
          </Typography>
        </Box>
      </CardActionArea>
    </Card>
  );
};

/** Eighth tile: a way forward for people who cannot name the trade they need. */
const NotSureCard = () => {
  const { t } = useLanguage();
  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        minHeight: 320,
        p: { xs: 3, md: 3.5 },
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        color: '#fff',
        background: `linear-gradient(155deg, ${brand.crimson} 0%, ${brand.crimsonHover} 45%, ${brand.navy} 100%)`,
      }}
    >
      <HelpOutline aria-hidden="true" sx={{ fontSize: 44, color: brand.gold }} />
      <Typography variant="h3" component="h3">{t.services.ctaTitle}</Typography>
      <Typography sx={{ color: 'rgba(255,255,255,0.92)', flex: 1 }}>{t.services.ctaBody}</Typography>
      <Button
        href={estimateHref()}
        onClick={linkHandler(estimateHref())}
        variant="contained"
        size="large"
        endIcon={<ArrowForward />}
        sx={{ bgcolor: '#fff', color: brand.navy, '&:hover': { bgcolor: '#F1F4F7' } }}
      >
        {t.services.ctaButton}
      </Button>
    </Card>
  );
};

export const Services = () => {
  const { t } = useLanguage();
  const [open, setOpen] = useState<ServiceId | null>(null);
  return (
    <Section id="services" labelledBy="services-title" tone="raised">
      <SectionHeading id="services-title" eyebrow={t.services.eyebrow} title={t.services.title} subtitle={t.services.subtitle} />
      <Grid container spacing={{ xs: 2.5, md: 3 }}>
        {SERVICE_IDS.map((id, index) => (
          <Grid key={id} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Reveal delay={(index % 3) * 80}>
              <ServiceCard id={id} onOpen={() => setOpen(id)} />
            </Reveal>
          </Grid>
        ))}
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Reveal delay={240}>
            <NotSureCard />
          </Reveal>
        </Grid>
      </Grid>
      <ServiceDialog service={open} onClose={() => setOpen(null)} />
    </Section>
  );
};
