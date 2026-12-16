import { EmailMessage } from 'cloudflare:email';
import type { Appointment } from '../shared/appointment';
import { err, ok, type Result } from '../shared/result';
import { buildRawEmail, headerSafe, type MailAddresses } from './mime';

export type MailError = 'mail_error';

/** I/O edge: sends via the Cloudflare `send_email` binding. Never throws. */
export const sendOwnerEmail = async (
  binding: SendEmail,
  addresses: MailAddresses,
  id: string,
  appointment: Appointment,
  now: Date,
): Promise<Result<void, MailError>> => {
  try {
    const raw = buildRawEmail(addresses, id, appointment, now);
    await binding.send(new EmailMessage(headerSafe(addresses.from), headerSafe(addresses.to), raw));
    return ok(undefined);
  } catch {
    return err('mail_error');
  }
};
