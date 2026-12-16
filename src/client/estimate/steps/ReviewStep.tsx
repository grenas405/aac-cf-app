import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Edit from '@mui/icons-material/EditRounded';
import Refresh from '@mui/icons-material/RefreshRounded';
import type { RefObject } from 'react';
import { LIMITS, type FieldErrors } from '../../../shared/appointment';
import { CITY_NAMES } from '../../../shared/cities';
import { formatDay } from '../../../shared/dates';
import { localeFor, useLanguage } from '../../prefs/language';
import { LabeledField } from '../../components/LabeledField';
import { errorText } from '../messages';
import { StepHeading } from '../StepHeading';
import type { TurnstileStatus } from '../useTurnstile';
import { STEPS, type Draft } from '../wizard';

type Props = {
  readonly draft: Draft;
  readonly errors: FieldErrors;
  readonly onEdit: (step: number) => void;
  readonly onNotes: (value: string) => void;
  readonly captchaRef: RefObject<HTMLDivElement | null>;
  readonly captchaStatus: TurnstileStatus;
  readonly onCaptchaRetry: () => void;
  readonly honeypotRef: RefObject<HTMLInputElement | null>;
};

const SummaryRow = ({ label, value, onEdit, editLabel }: { readonly label: string; readonly value: string; readonly onEdit: () => void; readonly editLabel: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: { xs: 2, sm: 2.5 }, borderRadius: '18px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography sx={{ color: 'text.secondary', fontSize: '1.05rem', fontWeight: 700 }}>{label}</Typography>
      <Typography sx={{ fontSize: '1.25rem', overflowWrap: 'anywhere' }}>{value}</Typography>
    </Box>
    <Button onClick={onEdit} variant="outlined" color="secondary" startIcon={<Edit />} aria-label={`${editLabel}: ${label}`} sx={{ flexShrink: 0, minHeight: 48 }}>
      {editLabel}
    </Button>
  </Box>
);

export const ReviewStep = ({ draft, errors, onEdit, onNotes, captchaRef, captchaStatus, onCaptchaRetry, honeypotRef }: Props) => {
  const { t, language } = useLanguage();
  const copy = t.wizard.steps.review;
  const when = t.wizard.steps.when;
  const locale = localeFor(language);
  const notesError = errorText(t, 'notes', errors.notes);
  const cityName = draft.city === 'other' ? t.wizard.steps.where.other : draft.city ? CITY_NAMES[draft.city] : '';
  const dayText = draft.date ? formatDay(draft.date, locale, { weekday: 'long', month: 'long', day: 'numeric' }) : '';
  const stepIndex = (id: (typeof STEPS)[number]): number => STEPS.indexOf(id);

  return (
    <section aria-labelledby="step-review">
      <StepHeading id="step-review" title={copy.title} hint={copy.hint} />
      <Stack spacing={1.5} sx={{ mt: 4 }}>
        <SummaryRow
          label={copy.services}
          value={draft.services.map((id) => t.services.items[id].title).join(', ')}
          onEdit={() => onEdit(stepIndex('service'))}
          editLabel={t.wizard.change}
        />
        <SummaryRow
          label={copy.when}
          value={`${dayText.charAt(0).toLocaleUpperCase()}${dayText.slice(1)} · ${draft.timeSlot ? when[draft.timeSlot] : ''}`}
          onEdit={() => onEdit(stepIndex('when'))}
          editLabel={t.wizard.change}
        />
        <SummaryRow
          label={copy.where}
          value={[draft.street, `${cityName} ${draft.zip}`.trim()].filter(Boolean).join(', ')}
          onEdit={() => onEdit(stepIndex('where'))}
          editLabel={t.wizard.change}
        />
        <SummaryRow
          label={copy.contact}
          value={`${draft.name} · ${draft.phone} · ${draft.contactMethod ? t.wizard.steps.contact[draft.contactMethod] : ''}`}
          onEdit={() => onEdit(stepIndex('contact'))}
          editLabel={t.wizard.change}
        />
      </Stack>

      <Box sx={{ mt: 4 }}>
        <LabeledField
          id="field-notes"
          label={copy.notes}
          value={draft.notes}
          onChange={onNotes}
          error={notesError}
          hint={copy.notesHint}
          multiline
          htmlInput={{ maxLength: LIMITS.notes }}
        />
      </Box>

      {/* Honeypot: hidden from people and assistive tech; bots that fill it are ignored by the server. */}
      <Box aria-hidden="true" sx={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label>
          Website
          <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </Box>

      <Box sx={{ mt: 4 }}>
        {captchaStatus === 'loading' ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary', mb: 1.5 }} role="status">
            <CircularProgress size={22} />
            <Typography>{copy.security}</Typography>
          </Box>
        ) : null}
        {captchaStatus === 'error' ? (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 1.5 }} role="alert">
            <Typography sx={{ color: 'error.main', fontWeight: 700 }}>{t.wizard.errors.captcha}</Typography>
            <Button onClick={onCaptchaRetry} variant="outlined" color="secondary" startIcon={<Refresh />}>{t.wizard.retry}</Button>
          </Box>
        ) : null}
        <Box ref={captchaRef} sx={{ minHeight: 65 }} />
      </Box>
    </section>
  );
};
