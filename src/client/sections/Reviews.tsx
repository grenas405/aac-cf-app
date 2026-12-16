import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Facebook from '@mui/icons-material/Facebook';
import FormatQuote from '@mui/icons-material/FormatQuoteRounded';
import { business } from '../../shared/business';
import { Section } from '../components/Section';
import { SectionHeading } from '../components/SectionHeading';
import { useLanguage } from '../prefs/language';

const FacebookButton = () => {
  const { t } = useLanguage();
  return (
    <Button href={business.facebookUrl} target="_blank" rel="noopener noreferrer" variant="contained" color="secondary" size="large" startIcon={<Facebook />}>
      {t.reviews.facebook}
    </Button>
  );
};

/** Real reviews only (from business.ts). Without them, point people to the Facebook page instead. */
export const Reviews = () => {
  const { t, language } = useLanguage();

  if (business.reviews.length === 0) {
    return (
      <Section id="reviews" labelledBy="reviews-title" tone="raised">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
          <Box>
            <Typography id="reviews-title" variant="h3" component="h2">{t.reviews.facebookTitle}</Typography>
            <Typography sx={{ color: 'text.secondary', mt: 1, maxWidth: '50ch' }}>{t.reviews.facebookBody}</Typography>
          </Box>
          <FacebookButton />
        </Stack>
      </Section>
    );
  }

  return (
    <Section id="reviews" labelledBy="reviews-title" tone="raised">
      <SectionHeading id="reviews-title" eyebrow={t.reviews.eyebrow} title={t.reviews.title} />
      <Grid container spacing={3}>
        {business.reviews.map((review) => (
          <Grid key={`${review.author}-${review.city}`} size={{ xs: 12, md: 4 }}>
            <Box component="figure" sx={{ m: 0, height: '100%', p: 3, borderRadius: '20px', bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
              <FormatQuote aria-hidden="true" sx={{ fontSize: 44, color: 'warning.main' }} />
              <Typography component="blockquote" sx={{ m: 0, fontSize: '1.2rem' }}>{review.quote[language]}</Typography>
              <Typography component="figcaption" sx={{ mt: 2, fontWeight: 700 }}>
                {review.author} · {review.city}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
      <Box sx={{ mt: 4 }}>
        <FacebookButton />
      </Box>
    </Section>
  );
};
