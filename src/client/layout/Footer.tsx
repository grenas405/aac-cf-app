import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Facebook from '@mui/icons-material/Facebook';
import Phone from '@mui/icons-material/PhoneRounded';
import Email from '@mui/icons-material/EmailRounded';
import { business } from '../../shared/business';
import { LEGAL_DOC_IDS } from '../../shared/legal/docs';
import { phoneLabel, telHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { legalHref } from '../routing/routes';
import { brand } from '../theme/tokens';
import { Logo } from './Logo';

const footerLink = { color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 1, minHeight: 48, fontSize: '1.15rem' } as const;

export const Footer = () => {
  const { t, language } = useLanguage();
  const tel = telHref();
  return (
    <Box component="footer" sx={{ bgcolor: brand.navyDeep, color: '#fff', pt: { xs: 6, md: 8 }, pb: { xs: 16, md: 6 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Logo size={72} />
            <Typography sx={{ mt: 2, color: '#C5D1DC' }}>{business.tagline[language]}</Typography>
            <Typography sx={{ mt: 1, color: '#C5D1DC' }}>{t.footer.area}</Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Typography component="h2" variant="h4" sx={{ mb: 1.5 }}>{t.footer.contact}</Typography>
            <Stack spacing={0.5}>
              {tel ? (
                <Link href={tel} sx={footerLink}><Phone aria-hidden="true" />{phoneLabel()}</Link>
              ) : (
                <Typography sx={{ color: '#C5D1DC', maxWidth: '32ch' }}>{t.footer.phonePending}</Typography>
              )}
              {business.email ? (
                <Link href={`mailto:${business.email}`} sx={footerLink}><Email aria-hidden="true" />{business.email}</Link>
              ) : null}
              <Link href={business.facebookUrl} target="_blank" rel="noopener noreferrer" sx={footerLink}>
                <Facebook aria-hidden="true" />{t.footer.facebook}
              </Link>
            </Stack>
          </Grid>
          {business.hours ? (
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography component="h2" variant="h4" sx={{ mb: 1.5 }}>{t.footer.hours}</Typography>
              <Typography sx={{ color: '#C5D1DC' }}>{business.hours[language]}</Typography>
            </Grid>
          ) : null}
        </Grid>
        <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.12)' }} />
        <Box component="nav" aria-label={t.footer.legal} sx={{ mb: 2 }}>
          <Stack component="ul" direction={{ xs: 'column', sm: 'row' }} useFlexGap sx={{ flexWrap: 'wrap', columnGap: 4, listStyle: 'none', p: 0, m: 0 }}>
            {LEGAL_DOC_IDS.map((doc) => {
              const href = legalHref(language, doc);
              return (
                <li key={doc}>
                  <Link href={href} onClick={linkHandler(href)} sx={{ ...footerLink, fontSize: '1.05rem' }}>
                    {t.legal.docs[doc].name}
                  </Link>
                </li>
              );
            })}
          </Stack>
        </Box>
        {/* Prerendered at build time: the year may differ for a few days after New Year until the next deploy. */}
        <Typography variant="body2" sx={{ color: '#AFC0CF' }} suppressHydrationWarning>
          © {new Date().getFullYear()} {business.name}. {t.footer.rights}
        </Typography>
      </Container>
    </Box>
  );
};
