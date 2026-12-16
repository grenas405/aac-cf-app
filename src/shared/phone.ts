import { err, ok, type Result } from './result';

export const digitsOnly = (input: string): string => input.replace(/\D/g, '');

/**
 * Normalize a US (NANP) phone number to 10 digits.
 * Accepts "(405) 555-0123", "405.555.0123", "+1 405 555 0123", etc.
 */
export const normalizeUsPhone = (input: string): Result<string, 'phone_invalid'> => {
  const digits = digitsOnly(input);
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  // NANP: area code and exchange cannot start with 0 or 1.
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(national) ? ok(national) : err('phone_invalid');
};

/** Progressive "(405) 555-0123" formatting while the person types. */
export const formatPhoneAsTyped = (input: string): string => {
  const raw = digitsOnly(input);
  const digits = (raw.length === 11 && raw.startsWith('1') ? raw.slice(1) : raw).slice(0, 10);
  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

/** "4055550123" → "(405) 555-0123". Assumes already-normalized input. */
export const formatNational = (tenDigits: string): string => formatPhoneAsTyped(tenDigits);

export const toE164 = (tenDigits: string): string => `+1${tenDigits}`;
