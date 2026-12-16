import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import MailOff from '@mui/icons-material/UnsubscribeRounded';
import type { AdminAppointment, AppointmentStatus } from '../../shared/admin';
import { useLanguage } from '../prefs/language';

/** Brand colors that pass WCAG AA in both themes. The status is always written out too. */
const STATUS_STYLE: Readonly<
  Record<AppointmentStatus, { readonly color: 'primary' | 'secondary' | 'success' | 'default'; readonly variant: 'filled' | 'outlined' }>
> = {
  new: { color: 'primary', variant: 'filled' },
  contacted: { color: 'secondary', variant: 'outlined' },
  scheduled: { color: 'secondary', variant: 'filled' },
  done: { color: 'success', variant: 'filled' },
  cancelled: { color: 'default', variant: 'outlined' },
};

/** MUI's light-mode warning amber is too pale on the page background; use a darker one there. */
const WARNING_ON_LIGHT = '#7A4100';

/** Status, language and email problems, as text (never color alone). */
export const RequestBadges = ({ appointment }: { readonly appointment: AdminAppointment }) => {
  const { t } = useLanguage();
  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      <Chip
        label={t.admin.statuses[appointment.status]}
        color={STATUS_STYLE[appointment.status].color}
        variant={STATUS_STYLE[appointment.status].variant}
        sx={{ fontWeight: 700 }}
      />
      {appointment.language === 'es' ? <Chip label={t.admin.spanish} variant="outlined" /> : null}
      {appointment.notified ? null : (
        <Chip
          icon={<MailOff />}
          label={t.admin.emailNotSent}
          color="warning"
          variant="outlined"
          sx={(theme) =>
            theme.applyStyles('light', {
              color: WARNING_ON_LIGHT,
              borderColor: WARNING_ON_LIGHT,
              '& .MuiChip-icon': { color: WARNING_ON_LIGHT },
            })
          }
        />
      )}
    </Stack>
  );
};
