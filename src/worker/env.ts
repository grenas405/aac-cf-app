/** Bindings declared in wrangler.jsonc. Kept by hand: small and explicit. */
export interface Env {
  readonly DB: D1Database;
  /** Email is optional: without MAIL, MAIL_FROM and MAIL_TO, requests are saved but not emailed. */
  readonly MAIL?: SendEmail;
  readonly LIMITER: RateLimit;
  readonly ADMIN_LIMITER: RateLimit;
  readonly ASSETS: Fetcher;
  /** Turnstile is optional: with no site key, the form and the server skip the check. */
  readonly TURNSTILE_SITE_KEY?: string;
  readonly TURNSTILE_SECRET_KEY?: string;
  readonly MAIL_FROM?: string;
  readonly MAIL_TO?: string;
  /** Secret, set in the Cloudflare dashboard. Undefined until it is set: the dashboard then stays off. */
  readonly ADMIN_PASSWORD?: string;
}
