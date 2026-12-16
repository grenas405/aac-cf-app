import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import type { ReactNode } from 'react';

type Props = {
  readonly id: string;
  readonly labelledBy: string;
  readonly tone?: 'default' | 'raised';
  readonly children: ReactNode;
};

/** Page band with consistent spacing. Alternating tones separate topics without extra lines. */
export const Section = ({ id, labelledBy, tone = 'default', children }: Props) => (
  <Box
    component="section"
    id={id}
    aria-labelledby={labelledBy}
    sx={{ bgcolor: tone === 'raised' ? 'background.paper' : 'background.default', py: { xs: 8, md: 12 } }}
  >
    <Container maxWidth="lg">{children}</Container>
  </Box>
);
