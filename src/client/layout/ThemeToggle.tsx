import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useColorScheme } from '@mui/material/styles';
import DarkMode from '@mui/icons-material/DarkModeRounded';
import LightMode from '@mui/icons-material/LightModeRounded';
import { useLanguage } from '../prefs/language';

/** Sun/moon switch. Dark is the default; MUI persists the choice under "aac-mode". */
export const ThemeToggle = () => {
  const { mode, systemMode, setMode } = useColorScheme();
  const { t } = useLanguage();
  const current = (mode === 'system' ? systemMode : mode) ?? 'dark';
  const label = current === 'dark' ? t.nav.toLight : t.nav.toDark;
  return (
    <Tooltip title={label}>
      <IconButton
        onClick={() => setMode(current === 'dark' ? 'light' : 'dark')}
        aria-label={label}
        sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.35)', borderRadius: '14px' }}
      >
        {current === 'dark' ? <LightMode /> : <DarkMode />}
      </IconButton>
    </Tooltip>
  );
};
