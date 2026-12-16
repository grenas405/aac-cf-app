import { business } from '../shared/business';
import { formatNational, toE164 } from '../shared/phone';

/** Pure link builders. Each returns null when the business has not provided that channel. */
export const telHref = (digits: string | null = business.phone): string | null =>
  digits ? `tel:${toE164(digits)}` : null;

export const smsHref = (digits: string): string => `sms:${toE164(digits)}`;

export const whatsappHref = (digits: string | null = business.whatsapp): string | null =>
  digits ? `https://wa.me/1${digits}` : null;

export const phoneLabel = (digits: string | null = business.phone): string | null =>
  digits ? formatNational(digits) : null;
