import type { FieldErrorCode, FieldName } from '../../shared/appointment';
import type { Dictionary } from '../../shared/i18n';

/** Pure: error code → plain-language sentence for this field. */
export const errorText = (t: Dictionary, field: FieldName, code: FieldErrorCode | undefined): string | null => {
  if (!code) return null;
  if (field === 'services') return t.wizard.errors.services;
  if (field === 'date' && code === 'required') return t.wizard.errors.date_invalid;
  if ((field === 'timeSlot' || field === 'city' || field === 'contactMethod') && code === 'required') {
    return t.wizard.errors.choice_invalid;
  }
  return t.wizard.errors[code];
};
