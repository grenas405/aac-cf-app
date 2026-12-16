import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import LocationOn from '@mui/icons-material/LocationOnRounded';
import MoreHoriz from '@mui/icons-material/MoreHorizRounded';
import { LIMITS, type FieldErrors } from '../../../shared/appointment';
import { CITY_IDS, CITY_NAMES, type CityId } from '../../../shared/cities';
import { digitsOnly } from '../../../shared/phone';
import { ChoiceButton } from '../../components/ChoiceButton';
import { useLanguage } from '../../prefs/language';
import { LabeledField } from '../../components/LabeledField';
import { FieldMessage } from '../../components/FieldMessage';
import { errorText } from '../messages';
import { StepHeading } from '../StepHeading';

type Props = {
  readonly city: CityId | '';
  readonly zip: string;
  readonly street: string;
  readonly errors: FieldErrors;
  readonly onChange: (field: 'city' | 'zip' | 'street', value: string) => void;
};

export const WhereStep = ({ city, zip, street, errors, onChange }: Props) => {
  const { t } = useLanguage();
  const copy = t.wizard.steps.where;
  const zipError = errorText(t, 'zip', errors.zip);
  const streetError = errorText(t, 'street', errors.street);

  return (
    <section aria-labelledby="step-where">
      <StepHeading id="step-where" title={copy.title} hint={copy.hint} />
      <FieldMessage text={errorText(t, 'city', errors.city)} />
      <Grid container spacing={{ xs: 1.25, sm: 1.5 }} sx={{ mt: 3 }} role="radiogroup" aria-labelledby="step-where">
        {CITY_IDS.map((id) => (
          <Grid key={id} size={{ xs: 6, md: 4 }}>
            <ChoiceButton
              kind="radio"
              selected={city === id}
              onClick={() => onChange('city', id)}
              label={id === 'other' ? copy.other : CITY_NAMES[id]}
              icon={id === 'other' ? <MoreHoriz /> : <LocationOn />}
            />
          </Grid>
        ))}
      </Grid>

      <Stack spacing={3.5} sx={{ mt: 5, maxWidth: 520 }}>
        <LabeledField
          id="field-zip"
          label={copy.zip}
          value={zip}
          onChange={(value) => onChange('zip', digitsOnly(value).slice(0, LIMITS.zip))}
          error={zipError}
          hint={copy.zipHint}
          maxWidth={260}
          htmlInput={{ inputMode: 'numeric', pattern: '[0-9]*', autoComplete: 'postal-code', maxLength: LIMITS.zip }}
        />
        <LabeledField
          id="field-street"
          label={copy.street}
          value={street}
          onChange={(value) => onChange('street', value)}
          error={streetError}
          htmlInput={{ autoComplete: 'street-address', maxLength: LIMITS.street }}
        />
      </Stack>
    </section>
  );
};
