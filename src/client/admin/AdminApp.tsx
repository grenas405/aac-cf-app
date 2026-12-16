import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../prefs/language';
import type { AppRoute } from '../routing/routes';
import { checkSession, logout } from './api';
import { AdminHeader } from './AdminHeader';
import { LoginScreen } from './LoginScreen';
import { adminErrorText } from './messages';
import { RequestDetail } from './RequestDetail';
import { RequestList } from './RequestList';
import type { AdminApiError } from './api';

type AdminRoute = Extract<AppRoute, { readonly name: 'admin' | 'admin_request' }>;
type Session = 'in' | 'out' | 'not_configured' | { readonly error: AdminApiError };

/** Owner dashboard shell. Loaded on demand, so public visitors never download it. */
export const AdminApp = ({ route }: { readonly route: AdminRoute }) => {
  const { t } = useLanguage();
  const [attempt, setAttempt] = useState(0);
  // Tagged with the check it came from, so a new check reads as "checking" without a reset.
  const [session, setSession] = useState<{ readonly attempt: number; readonly value: Session } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void checkSession().then((result) => {
      if (cancelled) return;
      const value: Session = result.ok
        ? 'in'
        : result.error === 'unauthorized'
          ? 'out'
          : result.error === 'not_configured'
            ? 'not_configured'
            : { error: result.error };
      setSession({ attempt, value });
    });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const current = session?.attempt === attempt ? session.value : null;
  const signedOut = useCallback(() => setSession({ attempt, value: 'out' }), [attempt]);
  const signedIn = useCallback(() => setSession({ attempt, value: 'in' }), [attempt]);
  const signOut = useCallback(() => {
    void logout().then(signedOut);
  }, [signedOut]);

  return (
    <>
      <AdminHeader onLogout={current === 'in' ? signOut : null} />
      <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none', minHeight: '70vh' }}>
        {current === null ? (
          <Container maxWidth="md" sx={{ py: 6 }}>
            <Typography>{t.admin.loading}</Typography>
          </Container>
        ) : null}
        {current === 'out' ? <LoginScreen onLoggedIn={signedIn} /> : null}
        {current === 'not_configured' ? (
          <Container maxWidth="sm" sx={{ py: 6 }}>
            <Alert severity="info">
              <AlertTitle>{t.admin.notConfigured.title}</AlertTitle>
              {t.admin.notConfigured.body}
            </Alert>
          </Container>
        ) : null}
        {current !== null && typeof current === 'object' ? (
          <Container maxWidth="sm" sx={{ py: 6 }}>
            <Alert
              severity="error"
              action={<Button color="inherit" onClick={() => setAttempt((n) => n + 1)} sx={{ minHeight: 44 }}>{t.admin.retry}</Button>}
            >
              {adminErrorText(t, current.error)}
            </Alert>
          </Container>
        ) : null}
        {current === 'in' && route.name === 'admin' ? <RequestList onUnauthorized={signedOut} /> : null}
        {current === 'in' && route.name === 'admin_request' ? (
          <RequestDetail key={route.id} id={route.id} onUnauthorized={signedOut} />
        ) : null}
      </Box>
    </>
  );
};
