import Box from '@mui/material/Box';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Fades content up once when it scrolls into view. Visible at once if motion is reduced.
 * It is hidden only under `html[data-js]`, which public/theme-init.js sets before first paint when the
 * browser can observe scrolling. So the prerendered HTML stays fully visible to crawlers and to
 * browsers without JavaScript.
 */
export const Reveal = ({ children, delay = 0 }: { readonly children: ReactNode; readonly delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (visible || !node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <Box
      ref={ref}
      data-reveal={visible ? 'shown' : 'pending'}
      sx={{
        height: '100%',
        transition: `opacity 600ms ease ${delay}ms, transform 600ms cubic-bezier(.2,.7,.2,1) ${delay}ms`,
        '@media (prefers-reduced-motion: no-preference)': {
          'html[data-js] &[data-reveal="pending"]': { opacity: 0, transform: 'translateY(24px)' },
        },
      }}
    >
      {children}
    </Box>
  );
};
