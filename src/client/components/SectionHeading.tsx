import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type Props = {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly align?: 'left' | 'center';
};

/** Eyebrow + heading + optional lead text. The heading id labels its section. */
export const SectionHeading = ({ id, eyebrow, title, subtitle, align = 'left' }: Props) => (
  <Stack spacing={1.5} sx={{ mb: { xs: 4, md: 6 }, textAlign: align, alignItems: align === 'center' ? 'center' : 'flex-start' }}>
    <Typography variant="overline" component="p" sx={{ color: 'secondary.main', display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Bar />
      {eyebrow}
    </Typography>
    <Typography id={id} variant="h2" component="h2" sx={{ maxWidth: '22ch' }}>
      {title}
    </Typography>
    {subtitle ? (
      <Typography variant="subtitle1" sx={{ color: 'text.secondary', maxWidth: '48ch' }}>
        {subtitle}
      </Typography>
    ) : null}
  </Stack>
);

const Bar = () => (
  <span aria-hidden="true" style={{ display: 'inline-block', width: 28, height: 4, borderRadius: 2, background: '#EBA029' }} />
);
