import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import ArrowBack from '@mui/icons-material/ArrowBackRounded';
import MapIcon from '@mui/icons-material/MapRounded';
import Send from '@mui/icons-material/SendRounded';
import { useState, type ReactNode } from 'react';
import { ADMIN_NOTES_MAX, APPOINTMENT_STATUSES, type AdminAppointment, type AppointmentStatus } from '../../shared/admin';
import { formatDay } from '../../shared/dates';
import { formatNational, toE164 } from '../../shared/phone';
import { interpolate } from '../../shared/i18n';
import type { Result } from '../../shared/result';
import { localeFor, useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { ADMIN_PATH } from '../routing/routes';
import { fetchRequest, resendEmail, updateRequest, type AdminApiError } from './api';
import { ContactButtons } from './ContactButtons';
import { mapHref, placeLabel, receivedLabel, serviceNames, visitLabel } from './format';
import { adminErrorText } from './messages';
import { RequestBadges } from './RequestBadges';
import { useAdminLoad } from './useAdminLoad';

const Field = ({ label, children }: { readonly label: string; readonly children: ReactNode }) => (
  <Box>
    <Typography component="h2" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
      {label}
    </Typography>
    <Box sx={{ mt: 0.5, fontSize: '1.15rem' }}>{children}</Box>
  </Box>
);

type Feedback = { readonly severity: 'success' | 'error'; readonly text: string } | null;

const Details = ({
  appointment,
  onChange,
  onUnauthorized,
}: {
  readonly appointment: AdminAppointment;
  readonly onChange: (next: AdminAppointment) => void;
  readonly onUnauthorized: () => void;
}) => {
  const { t, language } = useLanguage();
  const locale = localeFor(language);
  const [notes, setNotes] = useState(appointment.adminNotes);
  const [busy, setBusy] = useState<'status' | 'notes' | 'email' | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const run = async (
    kind: 'status' | 'notes' | 'email',
    action: () => Promise<Result<AdminAppointment, AdminApiError>>,
    successText: string | null,
  ) => {
    setBusy(kind);
    setFeedback(null);
    const result = await action();
    setBusy(null);
    if (result.ok) {
      onChange(result.value);
      setFeedback(successText ? { severity: 'success', text: successText } : null);
    } else if (result.error === 'unauthorized') {
      onUnauthorized();
    } else {
      setFeedback({ severity: 'error', text: adminErrorText(t, result.error) });
    }
  };

  const setStatus = (status: AppointmentStatus) =>
    void run('status', () => updateRequest(appointment.id, { status }), null);
  const saveNotes = () => void run('notes', () => updateRequest(appointment.id, { adminNotes: notes }), t.admin.saved);
  const resend = () => void run('email', () => resendEmail(appointment.id), t.admin.resent);

  return (
    <Stack spacing={3} sx={{ mt: 3 }}>
      <RequestBadges appointment={appointment} />
      <ContactButtons appointment={appointment} />

      {feedback ? (
        <Alert severity={feedback.severity} role={feedback.severity === 'error' ? 'alert' : 'status'}>
          {feedback.text}
        </Alert>
      ) : null}

      <Field label={t.admin.status}>
        <ToggleButtonGroup
          exclusive
          value={appointment.status}
          disabled={busy !== null}
          onChange={(_event, next: AppointmentStatus | null) => {
            if (next && next !== appointment.status) setStatus(next);
          }}
          aria-label={t.admin.status}
          sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButtonGroup-grouped': { border: 1, borderColor: 'divider', borderRadius: '12px !important', m: 0 } }}
        >
          {APPOINTMENT_STATUSES.map((status) => (
            <ToggleButton key={status} value={status} sx={{ minHeight: 48, px: 2, fontSize: '1.05rem', textTransform: 'none' }}>
              {t.admin.statuses[status]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Field>

      <Divider />

      <Field label={t.admin.visit}>{visitLabel(t, locale, appointment)}</Field>
      <Field label={t.wizard.steps.review.services}>{serviceNames(t, appointment)}</Field>
      <Field label={t.admin.place}>
        {placeLabel(t, appointment)}
        <Box>
          <Button href={mapHref(t, appointment)} target="_blank" rel="noopener noreferrer" color="secondary" startIcon={<MapIcon />} sx={{ mt: 1, minHeight: 44, px: 0 }}>
            {t.admin.map}
          </Button>
        </Box>
      </Field>
      <Field label={t.admin.phone}>
        <Link href={`tel:${toE164(appointment.phone)}`} color="secondary" sx={{ display: 'inline-block', minHeight: 44, py: 0.5 }}>
          {formatNational(appointment.phone)}
        </Link>{' '}
        · {interpolate(t.admin.prefers, { method: t.admin.methods[appointment.contactMethod] })}
      </Field>
      <Field label={t.admin.customerNotes}>
        <Typography sx={{ whiteSpace: 'pre-wrap', fontSize: 'inherit' }}>{appointment.notes || t.admin.none}</Typography>
      </Field>
      <Box sx={{ color: 'text.secondary', fontSize: '1rem' }}>
        <Typography sx={{ fontSize: 'inherit' }}>
          {interpolate(t.admin.received, { date: receivedLabel(locale, appointment.createdAt) })}
        </Typography>
        {appointment.policyVersion ? (
          <Typography sx={{ fontSize: 'inherit', mt: 0.5 }}>
            {interpolate(t.admin.policyVersion, {
              date: formatDay(appointment.policyVersion, locale, { year: 'numeric', month: 'long', day: 'numeric' }),
            })}
          </Typography>
        ) : null}
      </Box>

      <Divider />

      <Box>
        <Typography component="label" htmlFor="admin-notes" sx={{ display: 'block', fontWeight: 700, fontSize: '1.25rem', mb: 1 }}>
          {t.admin.adminNotes}
        </Typography>
        <TextField
          id="admin-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          helperText={t.admin.adminNotesHint}
          multiline
          minRows={3}
          fullWidth
          slotProps={{ htmlInput: { maxLength: ADMIN_NOTES_MAX } }}
        />
        <Button
          onClick={saveNotes}
          disabled={busy !== null || notes === appointment.adminNotes}
          variant="contained"
          sx={{ mt: 1.5, minHeight: 48 }}
        >
          {busy === 'notes' ? t.admin.saving : t.admin.save}
        </Button>
      </Box>

      {appointment.notified ? null : (
        <Box>
          <Button onClick={resend} disabled={busy !== null} variant="outlined" color="secondary" startIcon={<Send />} sx={{ minHeight: 48 }}>
            {busy === 'email' ? t.admin.resending : t.admin.resend}
          </Button>
        </Box>
      )}
    </Stack>
  );
};

export const RequestDetail = ({ id, onUnauthorized }: { readonly id: string; readonly onUnauthorized: () => void }) => {
  const { t } = useLanguage();
  const loaded = useAdminLoad(id, () => fetchRequest(id), onUnauthorized);
  const appointment = loaded.result?.ok ? loaded.result.value : null;

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Button href={ADMIN_PATH} onClick={linkHandler(ADMIN_PATH)} color="secondary" startIcon={<ArrowBack />} sx={{ minHeight: 48, px: 1 }}>
        {t.admin.back}
      </Button>
      {loaded.result === null ? <Typography sx={{ mt: 3 }}>{t.admin.loading}</Typography> : null}
      {loaded.result && !loaded.result.ok ? (
        <Alert
          severity="error"
          sx={{ mt: 3 }}
          action={loaded.result.error === 'not_found' ? null : <Button color="inherit" onClick={loaded.reload} sx={{ minHeight: 44 }}>{t.admin.retry}</Button>}
        >
          {adminErrorText(t, loaded.result.error)}
        </Alert>
      ) : null}
      {appointment ? (
        <>
          <Typography variant="h1" component="h1" sx={{ mt: 2, fontSize: { xs: '2.25rem', md: '2.75rem' }, overflowWrap: 'anywhere' }}>
            {appointment.name}
          </Typography>
          {/* Keyed by id so the notes box starts from the saved notes for each request. */}
          <Details key={appointment.id} appointment={appointment} onChange={loaded.replace} onUnauthorized={onUnauthorized} />
        </>
      ) : null}
    </Container>
  );
};
