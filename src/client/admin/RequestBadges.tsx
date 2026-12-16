import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import MailOff from '@mui/icons-material/UnsubscribeRounded';
import type { AdminAppointment, AppointmentStatus } from '../../shared/admin';
import { useLanguage } from '../prefs/language';

const STATUS_COLOR: Readonly<Record<AppointmentStatus, 'primary' | 'info' | 'success' | 'default' | 'secondary'>> = {
  new: 'primary',
  contacted: 'info',
  scheduled: 'secondary',
  done: 'success',
  cancelled: 'default',
};

/** Status, language and email problems, as text (never color alone). */
export const RequestBadges = ({ appointment }: { readonly appointment: AdminAppointment }) => {
  const { t } = useLanguage();
  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      <Chip label={t.admin.statuses[appointment.status]} color={STATUS_COLOR[appointment.status]} sx={{ fontWeight: 700 }} />
      {appointment.language === 'es' ? <Chip label={t.admin.spanish} variant="outlined" /> : null}
      {appointment.notified ? null : (
        <Chip icon={<MailOff />} label={t.admin.emailNotSent} color="warning" variant="outlined" />
      )}
    </Stack>
  );
};
