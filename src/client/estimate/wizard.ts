/**
 * Pure state machine for the estimate wizard. No React, no I/O — fully unit-tested.
 * Validation reuses the shared schema so the browser and the Worker agree on every rule.
 */
import {
  CONTACT_METHODS,
  TIME_SLOTS,
  validateAppointment,
  type Appointment,
  type ContactMethod,
  type FieldErrors,
  type FieldName,
  type Language,
  type TimeSlot,
} from '../../shared/appointment';
import { CITY_IDS, type CityId } from '../../shared/cities';
import { isWithinBookingWindow, parseIsoDate } from '../../shared/dates';
import { err, type Result } from '../../shared/result';
import { isServiceId, SERVICE_IDS, type ServiceId } from '../../shared/services';

export const STEPS = ['service', 'when', 'where', 'contact', 'review'] as const;
export type StepId = (typeof STEPS)[number];

/** Which fields each screen is responsible for. */
export const STEP_FIELDS: Readonly<Record<StepId, readonly FieldName[]>> = {
  service: ['services'],
  when: ['date', 'timeSlot'],
  where: ['city', 'zip', 'street'],
  contact: ['name', 'phone', 'contactMethod'],
  review: ['notes'],
};

export type Draft = {
  readonly services: readonly ServiceId[];
  readonly date: string;
  readonly timeSlot: TimeSlot | '';
  readonly city: CityId | '';
  readonly zip: string;
  readonly street: string;
  readonly name: string;
  readonly phone: string;
  readonly contactMethod: ContactMethod | '';
  readonly notes: string;
};

export type TextField = Exclude<keyof Draft, 'services'>;

export type SubmitError =
  | { readonly kind: 'network' }
  | { readonly kind: 'rate_limited' }
  | { readonly kind: 'captcha' }
  | { readonly kind: 'server' }
  | { readonly kind: 'validation'; readonly fields: FieldErrors };

export type WizardState = {
  readonly step: number;
  readonly draft: Draft;
  readonly errors: FieldErrors;
  readonly status: 'editing' | 'submitting' | 'done';
  readonly submitError: SubmitError | null;
  readonly todayIso: string;
  readonly maxDaysAhead: number;
};

export type WizardAction =
  | { readonly type: 'toggleService'; readonly service: ServiceId }
  | { readonly type: 'set'; readonly field: TextField; readonly value: string }
  | { readonly type: 'next' }
  | { readonly type: 'back' }
  | { readonly type: 'goTo'; readonly step: number }
  | { readonly type: 'submitStart' }
  | { readonly type: 'submitSuccess' }
  | { readonly type: 'submitFailure'; readonly error: SubmitError };

export const emptyDraft: Draft = {
  services: [],
  date: '',
  timeSlot: '',
  city: '',
  zip: '',
  street: '',
  name: '',
  phone: '',
  contactMethod: '',
  notes: '',
};

const str = (value: unknown, max: number): string => (typeof value === 'string' ? value.slice(0, max) : '');
const oneOf = <T extends string>(value: unknown, allowed: readonly T[]): T | '' =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : '';

/** Rebuild a draft from untrusted storage. Anything unexpected falls back to empty. */
export const parseDraft = (raw: unknown, todayIso: string, maxDaysAhead: number): Draft => {
  if (typeof raw !== 'object' || raw === null) return emptyDraft;
  const r = raw as Record<string, unknown>;
  const services = Array.isArray(r['services']) ? SERVICE_IDS.filter((id) => (r['services'] as unknown[]).includes(id)) : [];
  const date = parseIsoDate(r['date']);
  return {
    services,
    // A saved day that has already passed is dropped so the person picks again.
    date: date.ok && isWithinBookingWindow(date.value, todayIso, maxDaysAhead) && date.value > todayIso ? date.value : '',
    timeSlot: oneOf(r['timeSlot'], TIME_SLOTS),
    city: oneOf(r['city'], CITY_IDS),
    zip: str(r['zip'], 5),
    street: str(r['street'], 120),
    name: str(r['name'], 80),
    phone: str(r['phone'], 20),
    contactMethod: oneOf(r['contactMethod'], CONTACT_METHODS),
    notes: str(r['notes'], 1000),
  };
};

export const initWizard = (input: {
  readonly todayIso: string;
  readonly maxDaysAhead: number;
  readonly saved: unknown;
  readonly preselect: ServiceId | null;
}): WizardState => {
  const draft = parseDraft(input.saved, input.todayIso, input.maxDaysAhead);
  const services =
    input.preselect && !draft.services.includes(input.preselect)
      ? SERVICE_IDS.filter((id) => id === input.preselect || draft.services.includes(id))
      : draft.services;
  return {
    step: 0,
    draft: { ...draft, services },
    errors: {},
    status: 'editing',
    submitError: null,
    todayIso: input.todayIso,
    maxDaysAhead: input.maxDaysAhead,
  };
};

export const toPayload = (draft: Draft, language: Language): Record<string, unknown> => ({
  ...draft,
  services: [...draft.services],
  language,
});

const allErrors = (state: WizardState): FieldErrors => {
  const result = validateAppointment(toPayload(state.draft, 'en'), {
    todayIso: state.todayIso,
    maxDaysAhead: state.maxDaysAhead,
  });
  return result.ok ? {} : result.error;
};

const pick = (errors: FieldErrors, fields: readonly FieldName[]): FieldErrors =>
  Object.fromEntries(fields.flatMap((field) => (errors[field] ? [[field, errors[field]]] : [])));

const stepId = (step: number): StepId => STEPS[Math.min(Math.max(step, 0), STEPS.length - 1)] ?? 'service';

export const errorsForStep = (state: WizardState, step: number): FieldErrors =>
  pick(allErrors(state), STEP_FIELDS[stepId(step)]);

/** First step that owns any of the given field errors (used after a server 422). */
export const firstStepWithErrors = (errors: FieldErrors): number => {
  const index = STEPS.findIndex((id) => STEP_FIELDS[id].some((field) => errors[field]));
  return index === -1 ? STEPS.length - 1 : index;
};

/** Full validation before sending. Language is part of the payload but never user-invalid. */
export const prepareSubmission = (state: WizardState, language: Language): Result<Appointment, FieldErrors> => {
  if (state.status !== 'editing') return err({});
  return validateAppointment(toPayload(state.draft, language), {
    todayIso: state.todayIso,
    maxDaysAhead: state.maxDaysAhead,
  });
};

const withoutError = (errors: FieldErrors, field: FieldName): FieldErrors =>
  Object.fromEntries(Object.entries(errors).filter(([key]) => key !== field));

export const wizardReducer = (state: WizardState, action: WizardAction): WizardState => {
  switch (action.type) {
    case 'toggleService': {
      if (!isServiceId(action.service)) return state;
      const has = state.draft.services.includes(action.service);
      const services = SERVICE_IDS.filter((id) => (id === action.service ? !has : state.draft.services.includes(id)));
      return { ...state, draft: { ...state.draft, services }, errors: withoutError(state.errors, 'services') };
    }
    case 'set':
      return {
        ...state,
        draft: { ...state.draft, [action.field]: action.value },
        errors: withoutError(state.errors, action.field),
        submitError: null,
      };
    case 'next': {
      const errors = errorsForStep(state, state.step);
      if (Object.keys(errors).length > 0) return { ...state, errors };
      return { ...state, step: Math.min(state.step + 1, STEPS.length - 1), errors: {} };
    }
    case 'back':
      return { ...state, step: Math.max(state.step - 1, 0), errors: {}, submitError: null };
    case 'goTo':
      return { ...state, step: Math.min(Math.max(action.step, 0), STEPS.length - 1), errors: {}, submitError: null };
    case 'submitStart':
      return { ...state, status: 'submitting', submitError: null };
    case 'submitSuccess':
      return { ...state, status: 'done', submitError: null };
    case 'submitFailure':
      return action.error.kind === 'validation'
        ? {
            ...state,
            status: 'editing',
            submitError: action.error,
            errors: action.error.fields,
            step: firstStepWithErrors(action.error.fields),
          }
        : { ...state, status: 'editing', submitError: action.error };
  }
};
