import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { fonts } from '../theme/tokens';

type Props = {
  readonly size?: number;
  /** Hide the wordmark visually on very narrow screens (header only; the footer has room). */
  readonly compactOnNarrow?: boolean;
};

/** Visually hidden but still read by screen readers, so a link around the logo keeps its name. */
const visuallyHiddenBelow360 = {
  '@media (max-width: 359.95px)': {
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
  },
} as const;

/** Badge logo plus a readable wordmark (the badge text is too small to read at header size). */
export const Logo = ({ size = 52, compactOnNarrow = false }: Props) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
    <Box
      component="img"
      src="/images/logo-160.png"
      alt=""
      width={size}
      height={size}
      sx={{ width: size, height: size, flexShrink: 0 }}
    />
    <Box
      sx={{
        lineHeight: 1,
        color: '#fff',
        minWidth: 0,
        whiteSpace: 'nowrap',
        ...(compactOnNarrow ? visuallyHiddenBelow360 : {}),
      }}
    >
      <Typography
        component="span"
        sx={{ display: 'block', fontFamily: fonts.display, fontWeight: 700, fontSize: { xs: '1.2rem', sm: '1.45rem' }, letterSpacing: '0.04em', lineHeight: 1 }}
      >
        ALL AROUND
      </Typography>{' '}
      <Typography
        component="span"
        sx={{ display: 'block', fontFamily: fonts.display, fontWeight: 600, fontSize: { xs: '0.9rem', sm: '1.05rem' }, letterSpacing: '0.12em', color: '#9DBBD6', lineHeight: 1.1 }}
      >
        CONSTRUCTION
      </Typography>
    </Box>
  </Box>
);
