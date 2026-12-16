import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Visibility from '@mui/icons-material/VisibilityRounded';
import VisibilityOff from '@mui/icons-material/VisibilityOffRounded';
import { useState, type FormEvent } from 'react';
import { FieldMessage } from '../components/FieldMessage';
import { useLanguage } from '../prefs/language';
import { login } from './api';
import { adminErrorText } from './messages';

export const LoginScreen = ({ onLoggedIn }: { readonly onLoggedIn: () => void }) => {
  const { t } = useLanguage();
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || password.length === 0) return;
    setBusy(true);
    setError(null);
    const result = await login(password);
    setBusy(false);
    if (result.ok) {
      onLoggedIn();
      return;
    }
    setError(result.error === 'unauthorized' ? t.admin.login.wrong : adminErrorText(t, result.error));
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 6, md: 10 } }}>
      <Typography variant="h1" component="h1" sx={{ fontSize: { xs: '2.25rem', md: '2.75rem' } }}>
        {t.admin.login.title}
      </Typography>
      <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>{t.admin.login.hint}</Typography>
      <Box component="form" onSubmit={(event) => void submit(event)} noValidate sx={{ mt: 4 }}>
        <Typography component="label" htmlFor="admin-password" sx={{ display: 'block', fontWeight: 700, fontSize: '1.25rem', mb: 1 }}>
          {t.admin.login.password}
        </Typography>
        <TextField
          id="admin-password"
          type={visible ? 'text' : 'password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={Boolean(error)}
          fullWidth
          autoFocus
          slotProps={{
            htmlInput: { autoComplete: 'current-password', autoCapitalize: 'none', spellCheck: false, 'aria-describedby': error ? 'admin-login-error' : undefined },
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? t.admin.login.hide : t.admin.login.show}
                    aria-pressed={visible}
                    edge="end"
                    sx={{ width: 48, height: 48 }}
                  >
                    {visible ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <FieldMessage id="admin-login-error" text={error} />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={busy} sx={{ mt: 3, minHeight: 56 }}>
          {busy ? t.admin.login.submitting : t.admin.login.submit}
        </Button>
      </Box>
    </Container>
  );
};
