import type { Dictionary } from '../../shared/i18n';
import type { AdminApiError } from './api';

/** Plain-language text for a failed dashboard call. */
export const adminErrorText = (t: Dictionary, error: AdminApiError): string => {
  switch (error) {
    case 'network':
      return t.admin.errors.network;
    case 'not_found':
      return t.admin.errors.notFound;
    case 'mail_failed':
      return t.admin.errors.mail;
    case 'invalid':
      return t.admin.errors.invalid;
    case 'rate_limited':
      return t.admin.login.rateLimited;
    case 'not_configured':
      return t.admin.notConfigured.title;
    case 'unauthorized':
    case 'server':
      return t.admin.errors.server;
  }
};
