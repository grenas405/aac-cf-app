/**
 * Owner login, with no session table. The cookie holds "<expiresAtMs>.<signature>", where the
 * signature is HMAC-SHA256 keyed by ADMIN_PASSWORD. Changing the password therefore logs out every
 * device at once. Web Crypto only; no I/O.
 */
import { ADMIN_PASSWORD_MIN_LENGTH } from '../../shared/admin';

export const SESSION_COOKIE = '__Host-aac_admin';
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const encoder = new TextEncoder();

/** The dashboard only works with a real password; a missing or short one disables it. */
export const isAdminConfigured = (password: string | undefined): password is string =>
  typeof password === 'string' && password.length >= ADMIN_PASSWORD_MIN_LENGTH;

const toBase64Url = (bytes: ArrayBuffer): string => {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (text: string): Uint8Array<ArrayBuffer> | null => {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return null;
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
};

const signingKey = (password: string): Promise<CryptoKey> =>
  crypto.subtle.importKey(
    'raw',
    encoder.encode(`aac-admin-session-v1:${password}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );

/** Constant-time password check: both sides are hashed to 32 bytes, then compared in full. */
export const passwordMatches = async (password: string, attempt: string): Promise<boolean> => {
  const [expected, actual] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(password)),
    crypto.subtle.digest('SHA-256', encoder.encode(attempt)),
  ]);
  const a = new Uint8Array(expected);
  const b = new Uint8Array(actual);
  let difference = 0;
  for (let i = 0; i < a.length; i += 1) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
};

export const signSession = async (password: string, expiresAtMs: number): Promise<string> => {
  const payload = String(expiresAtMs);
  const signature = await crypto.subtle.sign('HMAC', await signingKey(password), encoder.encode(payload));
  return `${payload}.${toBase64Url(signature)}`;
};

/** Returns the expiry time when the token is genuine and current, otherwise null. */
export const verifySession = async (
  password: string,
  token: string | null,
  nowMs: number,
): Promise<number | null> => {
  if (!token || token.length > 200) return null;
  const [payload, signature, extra] = token.split('.');
  if (extra !== undefined || !payload || !signature || !/^\d{1,15}$/.test(payload)) return null;
  const expiresAtMs = Number(payload);
  // Reject expired tokens, and tokens that claim a longer life than we ever issue.
  if (expiresAtMs <= nowMs || expiresAtMs > nowMs + SESSION_TTL_MS) return null;
  const bytes = fromBase64Url(signature);
  if (!bytes) return null;
  const genuine = await crypto.subtle.verify('HMAC', await signingKey(password), bytes, encoder.encode(payload));
  return genuine ? expiresAtMs : null;
};

/** Value of one cookie from a Cookie header, or null. */
export const readCookie = (header: string | null, name: string): string | null => {
  if (!header) return null;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
};

/**
 * HttpOnly: page scripts cannot read it. SameSite=Strict: other sites cannot send it.
 * The __Host- prefix requires Secure and Path=/ with no Domain, pinning it to this exact origin.
 */
export const sessionCookie = (token: string): string =>
  `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${SESSION_TTL_MS / 1000}; HttpOnly; Secure; SameSite=Strict`;

export const clearedSessionCookie = (): string =>
  `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;
