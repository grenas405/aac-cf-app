import Link from '@mui/material/Link';
import { useLanguage } from '../prefs/language';

/** First focusable element: lets keyboard users jump past the header. */
export const SkipLink = () => {
  const { t } = useLanguage();
  return (
    <Link
      href="#main"
      sx={{
        position: 'absolute',
        left: 16,
        top: -80,
        zIndex: 2000,
        p: 2,
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderRadius: '8px',
        fontWeight: 700,
        '&:focus': { top: 16 },
      }}
    >
      {t.nav.skip}
    </Link>
  );
};
