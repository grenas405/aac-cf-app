import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import Check from '@mui/icons-material/CheckCircleRounded';
import LocationOn from '@mui/icons-material/LocationOnRounded';
import Phone from '@mui/icons-material/PhoneRounded';
import { CITY_NAMES } from '../../shared/cities';
import { interpolate } from '../../shared/i18n';
import { SERVICE_IDS, serviceImage, type ServiceId } from '../../shared/services';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { Section } from '../components/Section';
import { serviceIcon } from '../components/serviceIcons';
import { telHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref, homeHref, serviceHref } from '../routing/routes';
import { FinalCta } from '../sections/FinalCta';

const crumbLink = { display: 'inline-flex', alignItems: 'center', minHeight: 48, fontWeight: 700 } as const;

const OtherServices = ({ current }: { readonly current: ServiceId }) => {
  const { t, language } = useLanguage();
  return (
    <Section id="other-services" labelledBy="other-services-title">
      <Typography id="other-services-title" variant="h2">{t.servicePage.otherTitle}</Typography>
      <Grid container spacing={2} sx={{ mt: 3 }}>
        {SERVICE_IDS.filter((id) => id !== current).map((id) => {
          const href = serviceHref(language, id);
          return (
            <Grid key={id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card elevation={0} sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
                <CardActionArea href={href} onClick={linkHandler(href)} sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1.5, p: 2.5, minHeight: 72 }}>
                  <Box aria-hidden="true" sx={{ display: 'flex', color: 'primary.main', '& svg': { fontSize: 32 } }}>{serviceIcon[id]}</Box>
                  <Typography component="span" sx={{ fontWeight: 700, fontSize: '1.2rem', flex: 1 }}>{t.services.items[id].name}</Typography>
                  <ArrowForward aria-hidden="true" sx={{ color: 'secondary.main' }} />
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Section>
  );
};

/** One trade on its own page, so it can be found in search and shared as a link. */
export const ServicePage = ({ service }: { readonly service: ServiceId }) => {
  const { t, language } = useLanguage();
  const copy = t.services.items[service];
  const home = homeHref(language);
  const estimate = estimateHref(language, service);
  const tel = telHref();

  return (
    <>
      <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 4 }, pb: { xs: 8, md: 12 } }}>
        <Breadcrumbs aria-label={t.servicePage.breadcrumb} sx={{ mb: { xs: 2, md: 4 }, fontSize: '1.1rem' }}>
          <Link href={home} onClick={linkHandler(home)} color="secondary" sx={crumbLink}>
            {t.nav.home}
          </Link>
          <Link href={`${home}#services`} onClick={linkHandler(`${home}#services`)} color="secondary" sx={crumbLink}>
            {t.nav.services}
          </Link>
          <Typography aria-current="page" sx={{ fontSize: 'inherit', color: 'text.primary' }}>
            {copy.name}
          </Typography>
        </Breadcrumbs>

        <Grid container spacing={{ xs: 4, md: 6 }} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', color: 'primary.main', '& svg': { fontSize: 36 } }}>
              <Box aria-hidden="true" sx={{ display: 'flex' }}>{serviceIcon[service]}</Box>
              <Typography variant="overline" component="p" sx={{ color: 'secondary.main', fontSize: '1.05rem' }}>
                {t.hero.eyebrow}
              </Typography>
            </Stack>
            <Typography variant="h1" sx={{ mt: 1, fontSize: { xs: '2.5rem', md: '3.4rem' }, textWrap: 'balance' }}>
              {interpolate(t.servicePage.heading, { name: copy.name })}
            </Typography>
            <Typography sx={{ mt: 2, fontSize: '1.3rem', color: 'text.secondary' }}>{copy.short}</Typography>

            <Typography variant="h2" sx={{ mt: 4, fontSize: '1.8rem' }}>{t.services.includes}</Typography>
            <List>
              {copy.details.map((line) => (
                <ListItem key={line} disableGutters sx={{ alignItems: 'flex-start' }}>
                  <ListItemIcon sx={{ minWidth: 44, mt: 0.5 }}>
                    <Check sx={{ color: 'success.main', fontSize: 28 }} />
                  </ListItemIcon>
                  <ListItemText primary={line} slotProps={{ primary: { sx: { fontSize: '1.2rem' } } }} />
                </ListItem>
              ))}
            </List>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2 }}>
              <Button href={estimate} onClick={linkHandler(estimate)} variant="contained" size="large" endIcon={<ArrowForward />}>
                {t.services.request}
              </Button>
              {tel ? (
                <Button href={tel} variant="outlined" color="secondary" size="large" startIcon={<Phone />}>
                  {t.nav.call}
                </Button>
              ) : null}
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ borderRadius: '16px', overflow: 'hidden', boxShadow: 6 }}>
              <ResponsiveImage name={serviceImage(service)} alt={copy.alt} sizes="(min-width: 1200px) 560px, (min-width: 900px) 50vw, 100vw" priority sx={{ aspectRatio: '4 / 3' }} />
            </Box>
          </Grid>
        </Grid>
      </Container>

      <Section id="service-area" labelledBy="service-area-title" tone="raised">
        <Typography id="service-area-title" variant="h2">{t.servicePage.areaTitle}</Typography>
        <Stack component="ul" direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.25, listStyle: 'none', p: 0, m: 0, mt: 3 }}>
          {Object.values(CITY_NAMES).map((city) => (
            <Box
              component="li"
              key={city}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 2, minHeight: 48, borderRadius: 999, border: '1px solid', borderColor: 'divider', fontWeight: 700, fontSize: '1.1rem' }}
            >
              <LocationOn aria-hidden="true" sx={{ color: 'primary.main', fontSize: 22 }} />
              {city}
            </Box>
          ))}
        </Stack>
        <Typography sx={{ mt: 3, fontSize: '1.2rem', color: 'text.secondary' }}>{t.area.subtitle}</Typography>
      </Section>

      <OtherServices current={service} />
      <FinalCta />
    </>
  );
};
