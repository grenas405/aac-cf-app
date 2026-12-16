import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Phone from '@mui/icons-material/PhoneRounded';
import Sms from '@mui/icons-material/SmsRounded';
import WhatsApp from '@mui/icons-material/WhatsApp';
import type { ReactElement } from 'react';
import { LIMITS, type ContactMethod, type FieldErrors } from '../../../shared/appointment';
import { formatPhoneAsTyped } from '../../../shared/phone';
import { ChoiceButton } from '../../components/ChoiceButton';
import { useLanguage } from '../../prefs/language';
import { LabeledField } from '../../components/LabeledField';
import { FieldMessage } from '../../components/FieldMessage';
import { errorText } from '../messages';
import { StepHeading } from '../StepHeading';

const METHODS: ReadonlyArray<{ readonly id: ContactMethod; readonly icon: ReactElement }> = [
  { id: 'call', icon: <Phone /> },
  { id: 'text', icon: <Sms /> },
  { id: 'whatsapp', icon: <WhatsApp /> },
];

type Props = {
  readonly name: string;
  readonly phone: string;
  readonly contactMethod: ContactMethod | '';
  readonly errors: FieldErrors;
  readonly onChange: (field: 'name' | 'phone' | 'contactMethod', value: string) => void;
};

export const ContactStep = ({ name, phone, contactMethod, errors, onChange }: Props) => {
  const { t } = useLanguage();
  const copy = t.wizard.steps.contact;
  const nameError = errorText(t, 'name', errors.name);
  const phoneError = errorText(t, 'phone', errors.phone);

  return (
    <section aria-labelledby="step-contact">
      <StepHeading id="step-contact" title={copy.title} />
      <Stack spacing={3.5} sx={{ mt: 4, maxWidth: 520 }}>
        <LabeledField
          id="field-name"
          label={copy.name}
          value={name}
          onChange={(value) => onChange('name', value)}
          error={nameError}
          htmlInput={{ autoComplete: 'name', maxLength: LIMITS.name, autoCapitalize: 'words' }}
        />
        <LabeledField
          id="field-phone"
          label={copy.phone}
          type="tel"
          value={phone}
          placeholder="(405) 555-0123"
          onChange={(value) => onChange('phone', formatPhoneAsTyped(value))}
          error={phoneError}
          htmlInput={{ inputMode: 'tel', autoComplete: 'tel-national', maxLength: 14 }}
        />
      </Stack>

      <Typography id="method-title" variant="h4" component="h3" sx={{ mt: 5 }}>
        {copy.method}
      </Typography>
      <FieldMessage text={errorText(t, 'contactMethod', errors.contactMethod)} />
      <Grid container spacing={1.5} sx={{ mt: 2 }} role="radiogroup" aria-labelledby="method-title">
        {METHODS.map((method) => (
          <Grid key={method.id} size={{ xs: 12, sm: 4 }}>
            <ChoiceButton
              kind="radio"
              selected={contactMethod === method.id}
              onClick={() => onChange('contactMethod', method.id)}
              label={copy[method.id]}
              icon={method.icon}
            />
          </Grid>
        ))}
      </Grid>
    </section>
  );
};
