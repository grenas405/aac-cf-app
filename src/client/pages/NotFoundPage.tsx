import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Home from '@mui/icons-material/HomeRounded';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { homeHref } from '../routing/routes';

export const NotFoundPage = () => {
  const { t, language } = useLanguage();
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 10, md: 16 }, textAlign: 'center' }}>
      <Typography variant="h1" component="h1" sx={{ fontSize: '3rem' }}>{t.notFound.title}</Typography>
      <Typography sx={{ mt: 2, color: 'text.secondary' }}>{t.notFound.body}</Typography>
      <Button href={homeHref(language)} onClick={linkHandler(homeHref(language))} variant="contained" size="large" startIcon={<Home />} sx={{ mt: 4 }}>
        {t.nav.home}
      </Button>
    </Container>
  );
};
