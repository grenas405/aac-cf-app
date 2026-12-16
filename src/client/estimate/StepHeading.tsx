import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';

/** Each screen's question. Receives focus when the step appears so screen readers announce it. */
export const StepHeading = ({ id, title, hint }: { readonly id: string; readonly title: string; readonly hint?: string }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <Typography ref={ref} id={id} tabIndex={-1} variant="h2" component="h2" sx={{ fontSize: { xs: '2.1rem', md: '2.8rem' }, outline: 'none' }}>
        {title}
      </Typography>
      {hint ? (
        <Typography sx={{ color: 'text.secondary', mt: 1, fontSize: '1.25rem' }}>{hint}</Typography>
      ) : null}
    </>
  );
};
