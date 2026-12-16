import { err, ok, type Result } from '../shared/result';

export type CaptchaError = 'captcha_failed' | 'captcha_unavailable';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TOKEN_LENGTH = 2048;

/** I/O edge: server-side Turnstile check. Every failure becomes a Result; never throws. */
export const verifyTurnstile = async (
  secret: string,
  token: string,
  ip: string | null,
  fetcher: typeof fetch = fetch,
): Promise<Result<true, CaptchaError>> => {
  if (token.length === 0 || token.length > MAX_TOKEN_LENGTH) return err('captcha_failed');

  const form = new FormData();
  form.set('secret', secret);
  form.set('response', token);
  if (ip) form.set('remoteip', ip);

  try {
    const response = await fetcher(VERIFY_URL, { method: 'POST', body: form });
    if (!response.ok) return err('captcha_unavailable');
    const data: unknown = await response.json();
    const success =
      typeof data === 'object' && data !== null && (data as { success?: unknown }).success === true;
    return success ? ok(true) : err('captcha_failed');
  } catch {
    return err('captcha_unavailable');
  }
};
