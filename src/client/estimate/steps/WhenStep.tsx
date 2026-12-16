import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Schedule from '@mui/icons-material/ScheduleRounded';
import WbSunny from '@mui/icons-material/WbSunnyRounded';
import WbTwilight from '@mui/icons-material/WbTwilightRounded';
import type { ReactElement } from 'react';
import type { FieldErrors, TimeSlot } from '../../../shared/appointment';
import { formatDay, nextWorkDays } from '../../../shared/dates';
import { ChoiceButton } from '../../components/ChoiceButton';
import { localeFor, useLanguage } from '../../prefs/language';
import { FieldMessage } from '../../components/FieldMessage';
import { errorText } from '../messages';
import { StepHeading } from '../StepHeading';

const DAYS_OFFERED = 10;

const SLOTS: ReadonlyArray<{ readonly id: TimeSlot; readonly icon: ReactElement }> = [
  { id: 'morning', icon: <WbTwilight /> },
  { id: 'afternoon', icon: <WbSunny /> },
  { id: 'any', icon: <Schedule /> },
];

const capitalize = (text: string): string => text.charAt(0).toLocaleUpperCase() + text.slice(1);

type Props = {
  readonly todayIso: string;
  readonly date: string;
  readonly timeSlot: TimeSlot | '';
  readonly errors: FieldErrors;
  readonly onChange: (field: 'date' | 'timeSlot', value: string) => void;
};

/** Big day buttons instead of a calendar picker: one tap, no typing, no tiny targets. */
export const WhenStep = ({ todayIso, date, timeSlot, errors, onChange }: Props) => {
  const { t, language } = useLanguage();
  const locale = localeFor(language);
  const copy = t.wizard.steps.when;

  return (
    <section aria-labelledby="step-when">
      <StepHeading id="step-when" title={copy.title} hint={copy.hint} />
      <FieldMessage text={errorText(t, 'date', errors.date)} />
      <Grid container columns={{ xs: 2, sm: 3, md: 5 }} spacing={{ xs: 1.25, sm: 1.5 }} sx={{ mt: 3 }} role="radiogroup" aria-labelledby="step-when">
        {nextWorkDays(todayIso, DAYS_OFFERED).map((day) => (
          <Grid key={day} size={1}>
            <ChoiceButton
              kind="radio"
              selected={date === day}
              onClick={() => onChange('date', day)}
              label={capitalize(formatDay(day, locale, { weekday: 'long' }))}
              sublabel={formatDay(day, locale, { month: 'long', day: 'numeric' })}
            />
          </Grid>
        ))}
      </Grid>

      <Typography id="time-title" variant="h4" component="h3" sx={{ mt: 5 }}>
        {copy.timeTitle}
      </Typography>
      <FieldMessage text={errorText(t, 'timeSlot', errors.timeSlot)} />
      <Grid container spacing={1.5} sx={{ mt: 2 }} role="radiogroup" aria-labelledby="time-title">
        {SLOTS.map((slot) => (
          <Grid key={slot.id} size={{ xs: 12, sm: 4 }}>
            <ChoiceButton
              kind="radio"
              selected={timeSlot === slot.id}
              onClick={() => onChange('timeSlot', slot.id)}
              label={copy[slot.id]}
              icon={slot.icon}
            />
          </Grid>
        ))}
      </Grid>
    </section>
  );
};
