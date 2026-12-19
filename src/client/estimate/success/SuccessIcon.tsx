import Box from '@mui/material/Box';
import CheckCircle from '@mui/icons-material/CheckCircleRounded';

/** The plain check mark: shown while the cartoon loads, or instead of it if it cannot load. */
export const SuccessIcon = () => (
  <Box sx={{ display: 'grid', placeItems: 'center', height: '100%' }}>
    <CheckCircle aria-hidden="true" sx={{ fontSize: 120, color: 'success.main' }} />
  </Box>
);
