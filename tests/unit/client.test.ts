import { describe, expect, it } from 'vitest';
import { classifyResponse, parseSiteKey } from '../../src/client/estimate/submit';
import {
  firstStepWithErrors,
  initWizard,
  parseDraft,
  prepareSubmission,
  wizardReducer,
  type WizardAction,
  type WizardState,
} from '../../src/client/estimate/wizard';
import { resolveLanguage } from '../../src/client/prefs/resolveLanguage';
import {
  alternatePath,
  estimateHref,
  homeHref,
  languageRedirect,
  parseRoute,
  serviceHref,
} from '../../src/client/routing/routes';
import { business } from '../../src/shared/business';
import { safeJsonForHtml, structuredData } from '../../src/shared/seo';

const TODAY = '2026-12-16';
const start = (): WizardState => initWizard({ todayIso: TODAY, maxDaysAhead: 14, saved: null, preselect: null });
const run = (state: WizardState, ...actions: WizardAction[]): WizardState => actions.reduce(wizardReducer, state);

const fillAll: WizardAction[] = [
  { type: 'toggleService', service: 'tile' },
  { type: 'next' },
  { type: 'set', field: 'date', value: '2026-12-18' },
  { type: 'set', field: 'timeSlot', value: 'morning' },
  { type: 'next' },
  { type: 'set', field: 'city', value: 'moore' },
  { type: 'set', field: 'zip', value: '73160' },
  { type: 'next' },
  { type: 'set', field: 'name', value: 'Rosa Hernández' },
  { type: 'set', field: 'phone', value: '(405) 555-0199' },
  { type: 'set', field: 'contactMethod', value: 'text' },
  { type: 'next' },
];

describe('wizard reducer', () => {
  it('blocks Next until the step is valid, then advances', () => {
    const blocked = run(start(), { type: 'next' });
    expect(blocked.step).toBe(0);
    expect(blocked.errors).toEqual({ services: 'required' });
    const moved = run(blocked, { type: 'toggleService', service: 'paint' }, { type: 'next' });
    expect(moved.step).toBe(1);
    expect(moved.errors).toEqual({});
  });

  it('only reports the current step’s fields', () => {
    const state = run(start(), { type: 'toggleService', service: 'paint' }, { type: 'next' }, { type: 'next' });
    expect(state.step).toBe(1);
    expect(Object.keys(state.errors).sort()).toEqual(['date', 'timeSlot']);
  });

  it('clears a field error as soon as the person edits it', () => {
    const state = run(start(), { type: 'next' }, { type: 'toggleService', service: 'demo' });
    expect(state.errors).toEqual({});
  });

  it('toggles services on and off in display order', () => {
    const state = run(
      start(),
      { type: 'toggleService', service: 'tile' },
      { type: 'toggleService', service: 'concrete' },
      { type: 'toggleService', service: 'paint' },
      { type: 'toggleService', service: 'tile' },
    );
    expect(state.draft.services).toEqual(['concrete', 'paint']);
  });

  it('reaches review with a complete, valid draft', () => {
    const state = run(start(), ...fillAll);
    expect(state.step).toBe(4);
    const prepared = prepareSubmission(state, 'es');
    expect(prepared.ok).toBe(true);
    if (prepared.ok) expect(prepared.value.phone).toBe('4055550199');
  });

  it('jumps back to the step that owns a server validation error', () => {
    const state = run(start(), ...fillAll, { type: 'submitStart' }, {
      type: 'submitFailure',
      error: { kind: 'validation', fields: { zip: 'zip_invalid' } },
    });
    expect(state.step).toBe(2);
    expect(state.status).toBe('editing');
    expect(state.errors).toEqual({ zip: 'zip_invalid' });
  });

  it('keeps the step and shows a message for network/server failures', () => {
    const state = run(start(), ...fillAll, { type: 'submitStart' }, { type: 'submitFailure', error: { kind: 'network' } });
    expect(state.step).toBe(4);
    expect(state.submitError).toEqual({ kind: 'network' });
  });

  it('preselects a service from the URL', () => {
    const state = initWizard({ todayIso: TODAY, maxDaysAhead: 14, saved: { services: ['tile'] }, preselect: 'concrete' });
    expect(state.draft.services).toEqual(['concrete', 'tile']);
  });

  it('maps fields to their steps', () => {
    expect(firstStepWithErrors({ services: 'required' })).toBe(0);
    expect(firstStepWithErrors({ phone: 'phone_invalid', zip: 'zip_invalid' })).toBe(2);
  });
});

describe('parseDraft (untrusted session storage)', () => {
  it('drops unknown values and past dates', () => {
    const draft = parseDraft(
      { services: ['tile', 'roofing'], city: 'gotham', date: '2026-12-01', timeSlot: 'midnight', name: 42, zip: '731601234' },
      TODAY,
      14,
    );
    expect(draft.services).toEqual(['tile']);
    expect(draft.city).toBe('');
    expect(draft.date).toBe('');
    expect(draft.timeSlot).toBe('');
    expect(draft.name).toBe('');
    expect(draft.zip).toBe('73160');
  });
  it('survives garbage', () => {
    expect(parseDraft('nope', TODAY, 14).services).toEqual([]);
    expect(parseDraft(null, TODAY, 14).services).toEqual([]);
  });
});

describe('classifyResponse', () => {
  it('maps every status to a UI outcome', () => {
    expect(classifyResponse(201, { id: 'abc' })).toEqual({ ok: true, value: { id: 'abc' } });
    expect(classifyResponse(422, { fields: { phone: 'phone_invalid' } })).toEqual({
      ok: false,
      error: { kind: 'validation', fields: { phone: 'phone_invalid' } },
    });
    expect(classifyResponse(429, null)).toEqual({ ok: false, error: { kind: 'rate_limited' } });
    expect(classifyResponse(403, null)).toEqual({ ok: false, error: { kind: 'captcha' } });
    expect(classifyResponse(500, null)).toEqual({ ok: false, error: { kind: 'server' } });
    expect(classifyResponse(201, { nope: 1 })).toEqual({ ok: false, error: { kind: 'server' } });
  });
});

describe('routes and language', () => {
  it('parses routes', () => {
    expect(parseRoute('/', '')).toEqual({ name: 'home', language: 'en' });
    expect(parseRoute('/es', '')).toEqual({ name: 'home', language: 'es' });
    expect(parseRoute('/es/', '')).toEqual({ name: 'home', language: 'es' });
    expect(parseRoute('/estimate', '?service=tile')).toEqual({ name: 'estimate', language: 'en', service: 'tile' });
    expect(parseRoute('/estimate/', '?service=<script>')).toEqual({ name: 'estimate', language: 'en', service: null });
    expect(parseRoute('/es/cotizacion', '?service=paint')).toEqual({ name: 'estimate', language: 'es', service: 'paint' });
    expect(parseRoute('/services/demolition', '')).toEqual({ name: 'service', language: 'en', service: 'demo' });
    expect(parseRoute('/es/servicios/concreto', '')).toEqual({ name: 'service', language: 'es', service: 'concrete' });
    // Each language uses its own words: no mixing.
    expect(parseRoute('/es/services/concrete', '')).toEqual({ name: 'not_found', language: 'es' });
    expect(parseRoute('/servicios/concreto', '')).toEqual({ name: 'not_found', language: 'en' });
    expect(parseRoute('/es/estimate', '')).toEqual({ name: 'not_found', language: 'es' });
    expect(parseRoute('/wp-admin', '')).toEqual({ name: 'not_found', language: 'en' });
    expect(parseRoute('/espanol', '')).toEqual({ name: 'not_found', language: 'en' });
    expect(estimateHref('en', 'paint')).toBe('/estimate?service=paint');
    expect(estimateHref('es')).toBe('/es/cotizacion');
    expect(homeHref('es')).toBe('/es');
    expect(serviceHref('es', 'tile')).toBe('/es/servicios/azulejo');
  });
  it('finds the same screen in the other language', () => {
    const at = (path: string, language: 'en' | 'es') => alternatePath(parseRoute(path, ''), path, language);
    expect(at('/', 'es')).toBe('/es');
    expect(at('/es', 'en')).toBe('/');
    expect(at('/services/hauling', 'es')).toBe('/es/servicios/acarreo');
    expect(at('/es/cotizacion', 'en')).toBe('/estimate');
    expect(at('/no-such-page', 'es')).toBe('/es/no-such-page');
    expect(at('/es/no-such-page', 'en')).toBe('/no-such-page');
    expect(at('/admin', 'es')).toBeNull();
  });
  it('sends old ?lang links and saved choices to the right language URL', () => {
    const go = (pathname: string, search: string, stored: string | null = null) => languageRedirect({ pathname, search, stored });
    expect(go('/', '')).toBeNull();
    expect(go('/', '?lang=es')).toBe('/es');
    expect(go('/', '?lang=en')).toBe('/');
    expect(go('/estimate', '?lang=es&service=tile')).toBe('/es/cotizacion?service=tile');
    expect(go('/es', '', 'en')).toBe('/');
    expect(go('/', '', 'es')).toBe('/es');
    // An explicit ?lang beats the saved choice.
    expect(go('/es', '?lang=es', 'en')).toBe('/es');
    expect(go('/', '?lang=xx', 'bogus')).toBe('/');
    expect(go('/no-such-page', '?lang=es')).toBe('/es/no-such-page');
    // The owner dashboard handles ?lang itself.
    expect(go('/admin', '?lang=es', 'en')).toBeNull();
  });
  it('resolves language: link → saved → browser → English', () => {
    expect(resolveLanguage({ search: '?lang=es', stored: 'en', browser: ['en-US'] })).toBe('es');
    expect(resolveLanguage({ search: '', stored: 'es', browser: ['en-US'] })).toBe('es');
    expect(resolveLanguage({ search: '?lang=xx', stored: null, browser: ['es-MX'] })).toBe('es');
    expect(resolveLanguage({ search: '', stored: 'bogus', browser: ['de'] })).toBe('en');
  });
});

describe('seo', () => {
  it('never lets JSON close the script tag', () => {
    expect(safeJsonForHtml({ x: '</script><script>alert(1)</script>' })).not.toContain('</script>');
  });
  it('omits facts that are not configured', () => {
    const data = structuredData(business);
    expect(data['telephone']).toBeUndefined();
    expect(data['knowsLanguage']).toEqual(['en', 'es']);
  });
});

describe('Turnstile config', () => {
  it('tells a site key, "switched off" and a bad response apart', () => {
    expect(parseSiteKey({ turnstileSiteKey: '0x4AAA' })).toBe('0x4AAA');
    expect(parseSiteKey({ turnstileSiteKey: null })).toBe('disabled');
    expect(parseSiteKey({ turnstileSiteKey: '' })).toBe('disabled');
    expect(parseSiteKey({})).toBeNull();
    expect(parseSiteKey(null)).toBeNull();
    expect(parseSiteKey({ turnstileSiteKey: 42 })).toBeNull();
  });
});
