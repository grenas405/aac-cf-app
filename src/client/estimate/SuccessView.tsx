import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Home from '@mui/icons-material/HomeRounded';
import Phone from '@mui/icons-material/PhoneRounded';
import { Suspense, useEffect, useRef } from 'react';
import { phoneLabel, telHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { homeHref } from '../routing/routes';
import { LazySuccessScene } from './success/loadScene';
import { SuccessIcon } from './success/SuccessIcon';

export const SuccessView = () => {
  const { t, language } = useLanguage();
  const heading = useRef<HTMLHeadingElement>(null);
  const tel = telHref();
  useEffect(() => {
    heading.current?.focus();
  }, []);
  return (
    <Box sx={{ textAlign: 'center', py: { xs: 4, md: 7 } }} role="status">
      {/* The cartoon is decoration: the heading and text below say everything, and show at once. The
          box keeps its shape while the cartoon loads, so nothing on the page moves. */}
      <Box data-testid="success-scene" aria-hidden="true" sx={{ width: '100%', maxWidth: 560, aspectRatio: '16 / 9', mx: 'auto' }}>
        <Suspense fallback={<SuccessIcon />}>
          <LazySuccessScene />
        </Suspense>
      </Box>
      <Typography ref={heading} tabIndex={-1} variant="h2" component="h1" sx={{ mt: 3, outline: 'none' }}>
        {t.wizard.success.title}
      </Typography>
      <Typography sx={{ mt: 2, fontSize: '1.35rem', color: 'text.secondary', maxWidth: '36ch', mx: 'auto' }}>
        {t.wizard.success.body}
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 5, justifyContent: 'center' }}>
        {tel ? (
          <Button href={tel} variant="outlined" color="secondary" size="large" startIcon={<Phone />}>{phoneLabel()}</Button>
        ) : null}
        <Button href={homeHref(language)} onClick={linkHandler(homeHref(language))} variant="contained" size="large" startIcon={<Home />}>
          {t.wizard.success.again}
        </Button>
      </Stack>
    </Box>
  );
};
