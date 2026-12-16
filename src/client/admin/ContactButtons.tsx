import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Phone from '@mui/icons-material/PhoneRounded';
import Sms from '@mui/icons-material/SmsRounded';
import WhatsApp from '@mui/icons-material/WhatsApp';
import type { AdminAppointment } from '../../shared/admin';
import { smsHref, telHref, whatsappHref } from '../contact';
import { useLanguage } from '../prefs/language';

/** Call is always offered; the customer's preferred way (text or WhatsApp) is shown first. */
export const ContactButtons = ({ appointment }: { readonly appointment: AdminAppointment }) => {
  const { t } = useLanguage();
  const tel = telHref(appointment.phone);
  const wa = whatsappHref(appointment.phone);
  const call = tel ? (
    <Button key="call" href={tel} variant={appointment.contactMethod === 'call' ? 'contained' : 'outlined'} color={appointment.contactMethod === 'call' ? 'primary' : 'secondary'} startIcon={<Phone />} sx={{ minHeight: 48 }}>
      {t.admin.call}
    </Button>
  ) : null;
  const preferred =
    appointment.contactMethod === 'text' ? (
      <Button key="text" href={smsHref(appointment.phone)} variant="contained" startIcon={<Sms />} sx={{ minHeight: 48 }}>
        {t.admin.text}
      </Button>
    ) : appointment.contactMethod === 'whatsapp' && wa ? (
      <Button
        key="whatsapp"
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        variant="contained"
        startIcon={<WhatsApp />}
        sx={{ minHeight: 48 }}
      >
        {t.admin.whatsapp}
      </Button>
    ) : null;
  return (
    <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {preferred}
      {call}
    </Stack>
  );
};
