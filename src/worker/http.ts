import type { FieldErrors } from '../shared/appointment';

export type ProblemCode =
  | 'not_found'
  | 'unauthorized'
  | 'forbidden'
  | 'method_not_allowed'
  | 'unsupported_media_type'
  | 'payload_too_large'
  | 'rate_limited'
  | 'bad_json'
  | 'captcha_failed'
  | 'validation_failed'
  | 'unavailable'
  | 'mail_failed'
  | 'not_configured'
  | 'server_error';

const TITLES: Readonly<Record<ProblemCode, string>> = {
  not_found: 'Not found',
  unauthorized: 'Login required',
  forbidden: 'Forbidden',
  method_not_allowed: 'Method not allowed',
  unsupported_media_type: 'Unsupported media type',
  payload_too_large: 'Payload too large',
  rate_limited: 'Too many requests',
  bad_json: 'Malformed JSON',
  captcha_failed: 'Verification failed',
  validation_failed: 'Validation failed',
  unavailable: 'Temporarily unavailable',
  mail_failed: 'Email could not be sent',
  not_configured: 'Not configured',
  server_error: 'Server error',
};

/** Defense-in-depth headers for API responses. Static assets get theirs from public/_headers. */
export const API_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};

export const json = (
  status: number,
  body: unknown,
  extra: Readonly<Record<string, string>> = {},
): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...API_HEADERS, ...extra },
  });

/** RFC 9457 problem details. Generic by design: never includes stack traces or internals. */
export const problem = (
  status: number,
  code: ProblemCode,
  options: {
    readonly fields?: FieldErrors;
    readonly headers?: Readonly<Record<string, string>>;
  } = {},
): Response =>
  new Response(
    JSON.stringify({
      type: 'about:blank',
      title: TITLES[code],
      status,
      code,
      ...(options.fields ? { fields: options.fields } : {}),
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/problem+json; charset=utf-8',
        ...API_HEADERS,
        ...options.headers,
      },
    },
  );
