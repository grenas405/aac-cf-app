import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Logout from '@mui/icons-material/LogoutRounded';
import { LanguageToggle } from '../layout/LanguageToggle';
import { Logo } from '../layout/Logo';
import { ThemeToggle } from '../layout/ThemeToggle';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { ADMIN_PATH } from '../routing/routes';
import { brand } from '../theme/tokens';

/** Same navy bar as the public site, without the public links. */
export const AdminHeader = ({ onLogout }: { readonly onLogout: (() => void) | null }) => {
  const { t } = useLanguage();
  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: brand.navy, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
      <Container maxWidth="md" disableGutters sx={{ px: { xs: 1.5, sm: 3 } }}>
        <Toolbar disableGutters sx={{ minHeight: { xs: 72, md: 80 }, gap: { xs: 1, sm: 2 } }}>
          <Link
            href={ADMIN_PATH}
            onClick={linkHandler(ADMIN_PATH)}
            underline="none"
            sx={{ display: 'flex', alignItems: 'center', minHeight: 48, borderRadius: '8px', minWidth: 0, flexShrink: 1 }}
          >
            <Logo size={48} compactOnNarrow />
          </Link>
          <Box sx={{ flex: 1 }} />
          <Stack direction="row" spacing={{ xs: 1, sm: 1.5 }} sx={{ alignItems: 'center', flexShrink: 0 }}>
            <LanguageToggle />
            <ThemeToggle />
            {onLogout ? (
              <Button
                onClick={onLogout}
                variant="outlined"
                aria-label={t.admin.logout}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)', minHeight: 48, minWidth: 48, px: { xs: 1, sm: 2 } }}
              >
                <Logout aria-hidden="true" />
                {/* Text only where there is room; the aria-label keeps the name on phones. */}
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 1 }}>
                  {t.admin.logout}
                </Box>
              </Button>
            ) : null}
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
