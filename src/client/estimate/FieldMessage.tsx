import Box from '@mui/material/Box';
import ErrorOutline from '@mui/icons-material/ErrorOutlineRounded';

/** Error text with an icon, so meaning never depends on color alone. Announced by screen readers. */
export const FieldMessage = ({ id, text }: { readonly id?: string; readonly text: string | null }) =>
  text ? (
    <Box
      id={id}
      role="alert"
      sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, color: 'error.main', fontWeight: 700, fontSize: '1.1rem', mt: 1.5 }}
    >
      <ErrorOutline aria-hidden="true" sx={{ mt: '2px' }} />
      <span>{text}</span>
    </Box>
  ) : null;

/** Inline helper used inside MUI TextField helperText. */
export const HelperWithIcon = ({ text }: { readonly text: string }) => (
  <Box component="span" sx={{ display: 'inline-flex', alignItems: 'flex-start', gap: 0.75, fontWeight: 700 }}>
    <ErrorOutline aria-hidden="true" sx={{ fontSize: 22, mt: '1px' }} />
    {text}
  </Box>
);
