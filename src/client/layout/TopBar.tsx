import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Phone from '@mui/icons-material/PhoneRounded';
import { phoneLabel, telHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref, homeHref } from '../routing/routes';
import { brand } from '../theme/tokens';
import { LanguageToggle } from './LanguageToggle';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

/** Navy in both themes: the logo artwork is designed for a dark background. */
export const TopBar = ({ showSectionLinks }: { readonly showSectionLinks: boolean }) => {
  const { t, language } = useLanguage();
  const tel = telHref();
  const home = homeHref(language);
  const sections = [
    { href: `${home}#services`, label: t.nav.services },
    { href: `${home}#how`, label: t.nav.how },
    { href: `${home}#area`, label: t.nav.area },
    { href: `${home}#faq`, label: t.nav.faq },
  ];

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{ bgcolor: brand.navy, color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)' }}
    >
      <Container maxWidth="lg" disableGutters sx={{ px: { xs: 1.5, sm: 3 } }}>
        <Toolbar disableGutters sx={{ minHeight: { xs: 72, md: 84 }, gap: { xs: 1, sm: 2 } }}>
          <Link
            href={home}
            onClick={linkHandler(home)}
            underline="none"
            sx={{ display: 'flex', alignItems: 'center', minHeight: 48, borderRadius: '8px', minWidth: 0, flexShrink: 1 }}
          >
            <Logo size={52} compactOnNarrow />
          </Link>

          {showSectionLinks ? (
            <Stack component="nav" aria-label={t.nav.services} direction="row" spacing={0.5} sx={{ display: { xs: 'none', lg: 'flex' }, ml: 2 }}>
              {sections.map((section) => (
                <Button
                  key={section.href}
                  href={section.href}
                  onClick={linkHandler(section.href)}
                  sx={{ color: 'rgba(255,255,255,0.9)', minHeight: 48, px: 1.25, fontSize: '1.05rem', whiteSpace: 'nowrap' }}
                >
                  {section.label}
                </Button>
              ))}
            </Stack>
          ) : null}

          <Box sx={{ flex: 1 }} />

          <Stack direction="row" spacing={{ xs: 1, sm: 1.5 }} sx={{ alignItems: 'center', flexShrink: 0 }}>
            <LanguageToggle />
            <ThemeToggle />
            {tel ? (
              <Button
                href={tel}
                variant="outlined"
                startIcon={<Phone />}
                sx={{ display: { xs: 'none', md: 'inline-flex' }, color: '#fff', borderColor: 'rgba(255,255,255,0.5)', minHeight: 48 }}
              >
                {phoneLabel()}
              </Button>
            ) : null}
            <Button
              href={estimateHref(language)}
              onClick={linkHandler(estimateHref(language))}
              variant="contained"
              sx={{ display: { xs: 'none', md: 'inline-flex' }, minHeight: 48 }}
            >
              {t.nav.estimate}
            </Button>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
