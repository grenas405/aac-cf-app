import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import type { InputHTMLAttributes } from 'react';
import { HelperWithIcon } from '../estimate/FieldMessage';

type Props = {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error: string | null;
  readonly hint?: string;
  readonly type?: 'text' | 'tel';
  readonly placeholder?: string;
  readonly multiline?: boolean;
  readonly maxWidth?: number;
  readonly htmlInput?: InputHTMLAttributes<HTMLInputElement> & Record<`data-${string}`, string>;
};

/**
 * Big text field with its label always visible above the box. Floating labels shrink and get cut off
 * with long Spanish text, and they confuse people who are not used to web forms.
 */
export const LabeledField = ({ id, label, value, onChange, error, hint, type = 'text', placeholder, multiline = false, maxWidth, htmlInput }: Props) => (
  <Box sx={{ maxWidth: maxWidth ?? '100%' }}>
    <Typography component="label" htmlFor={id} sx={{ display: 'block', fontWeight: 700, fontSize: '1.25rem', mb: 1 }}>
      {label}
    </Typography>
    <TextField
      id={id}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      error={Boolean(error)}
      helperText={error ? <HelperWithIcon text={error} /> : hint}
      placeholder={placeholder}
      multiline={multiline}
      minRows={multiline ? 3 : undefined}
      fullWidth
      slotProps={{ htmlInput: htmlInput ?? {} }}
    />
  </Box>
);
