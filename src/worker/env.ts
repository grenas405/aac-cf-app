/** Bindings declared in wrangler.jsonc. Kept by hand: small and explicit. */
export interface Env {
  readonly DB: D1Database;
  readonly MAIL: SendEmail;
  readonly LIMITER: RateLimit;
  readonly ASSETS: Fetcher;
  readonly TURNSTILE_SITE_KEY: string;
  readonly TURNSTILE_SECRET_KEY: string;
  readonly MAIL_FROM: string;
  readonly MAIL_TO: string;
}
