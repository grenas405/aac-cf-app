import ButtonBase from '@mui/material/ButtonBase';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Check from '@mui/icons-material/CheckRounded';
import CheckCircle from '@mui/icons-material/CheckCircle';
import type { ReactNode } from 'react';

type Props = {
  readonly label: string;
  readonly sublabel?: string;
  readonly icon?: ReactNode;
  readonly media?: ReactNode;
  readonly selected: boolean;
  readonly onClick: () => void;
  /** 'checkbox' for multi-select, 'radio' for single choice. */
  readonly kind: 'checkbox' | 'radio';
  readonly lang?: string;
};

/**
 * A large tap target for one choice. Selection is shown three ways — border, fill and a check icon —
 * so it never depends on color alone.
 */
export const ChoiceButton = ({ label, sublabel, icon, media, selected, onClick, kind, lang }: Props) => (
  <ButtonBase
    onClick={onClick}
    role={kind}
    aria-checked={selected}
    lang={lang}
    focusRipple
    sx={(theme) => ({
      position: 'relative',
      width: '100%',
      height: '100%',
      minHeight: 72,
      display: 'flex',
      flexDirection: media ? 'column' : 'row',
      alignItems: media ? 'stretch' : 'center',
      justifyContent: 'flex-start',
      gap: media ? 0 : 1.5,
      p: media ? 0 : 2,
      textAlign: 'left',
      borderRadius: '18px',
      overflow: 'hidden',
      border: '3px solid',
      borderColor: selected ? 'primary.main' : 'divider',
      bgcolor: selected ? 'rgba(216,25,41,0.14)' : 'background.paper',
      color: 'text.primary',
      transition: 'border-color 150ms, background-color 150ms, transform 150ms',
      '&:hover': { borderColor: selected ? 'primary.main' : 'secondary.main' },
      '&:active': { transform: 'scale(0.98)' },
      [theme.breakpoints.up('md')]: { minHeight: 80 },
    })}
  >
    {media ? (
      <Box sx={{ position: 'relative', width: '100%' }}>
        {media}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 44,
            height: 44,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            bgcolor: selected ? 'primary.main' : 'rgba(12,27,40,0.55)',
            border: '3px solid #fff',
            color: '#fff',
            transition: 'background-color 150ms',
          }}
        >
          <Check sx={{ fontSize: 28, opacity: selected ? 1 : 0 }} />
        </Box>
      </Box>
    ) : null}
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: media ? 1.75 : 0, width: '100%' }}>
      {icon ? (
        <Box aria-hidden="true" sx={{ display: 'flex', color: selected ? 'primary.light' : 'secondary.main', '& svg': { fontSize: 34 } }}>
          {icon}
        </Box>
      ) : null}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="span" sx={{ display: 'block', fontWeight: 700, fontSize: '1.2rem', lineHeight: 1.25 }}>
          {label}
        </Typography>
        {sublabel ? (
          <Typography component="span" sx={{ display: 'block', color: 'text.secondary', fontSize: '1.05rem', lineHeight: 1.3 }}>
            {sublabel}
          </Typography>
        ) : null}
      </Box>
      {media ? null : (
        <CheckCircle
          aria-hidden="true"
          sx={{ fontSize: 32, color: 'primary.main', opacity: selected ? 1 : 0, transition: 'opacity 150ms', flexShrink: 0 }}
        />
      )}
    </Box>
  </ButtonBase>
);
