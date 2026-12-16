import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useColorScheme } from '@mui/material/styles';
import ArrowBack from '@mui/icons-material/ArrowBackRounded';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import Phone from '@mui/icons-material/PhoneRounded';
import Send from '@mui/icons-material/SendRounded';
import { useEffect, useReducer, useRef } from 'react';
import { business } from '../../shared/business';
import { isoDateInZone } from '../../shared/dates';
import { interpolate } from '../../shared/i18n';
import type { ServiceId } from '../../shared/services';
import { telHref } from '../contact';
import { useLanguage } from '../prefs/language';
import { readStorage, removeStorage, writeStorage } from '../prefs/storage';
import { brand } from '../theme/tokens';
import { ContactStep } from './steps/ContactStep';
import { ReviewStep } from './steps/ReviewStep';
import { ServiceStep } from './steps/ServiceStep';
import { WhenStep } from './steps/WhenStep';
import { WhereStep } from './steps/WhereStep';
import { postAppointment } from './submit';
import { SuccessView } from './SuccessView';
import { useTurnstile } from './useTurnstile';
import {
  errorsForStep,
  initWizard,
  prepareSubmission,
  STEPS,
  toPayload,
  wizardReducer,
  type SubmitError,
  type TextField,
} from './wizard';

const DRAFT_KEY = 'aac-estimate-draft';

const readSavedDraft = (): unknown => {
  const raw = readStorage('sessionStorage', DRAFT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
};

/**
 * After a failed "Next", bring the first problem on screen; focus it if it is a text box.
 * Runs after React's effects (including the scroll-to-top on step change) so it always wins.
 */
const revealFirstProblem = (): void => {
  window.setTimeout(() => {
    const target = document.querySelector<HTMLElement>('main [role="alert"], main [aria-invalid="true"]');
    if (!target) return;
    target.scrollIntoView({ block: 'center' });
    if (target.matches('input, textarea')) target.focus({ preventScroll: true });
  }, 50);
};

const submitMessage = (error: SubmitError, errors: ReturnType<typeof useLanguage>['t']['wizard']['errors']): string => {
  switch (error.kind) {
    case 'network':
      return errors.network;
    case 'rate_limited':
      return errors.rate_limited;
    case 'captcha':
      return errors.captcha;
    case 'validation':
      return errors.fixBelow;
    case 'server':
      return errors.server;
  }
};

export const EstimateWizard = ({ preselect }: { readonly preselect: ServiceId | null }) => {
  const { t, language } = useLanguage();
  const { mode, systemMode } = useColorScheme();
  const [state, dispatch] = useReducer(wizardReducer, undefined, () =>
    initWizard({
      todayIso: isoDateInZone(new Date()),
      maxDaysAhead: business.bookingDaysAhead,
      saved: readSavedDraft(),
      preselect,
    }),
  );
  const captchaRef = useRef<HTMLDivElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const stepId = STEPS[state.step] ?? 'service';
  const isReview = stepId === 'review';
  const theme = (mode === 'system' ? systemMode : mode) === 'light' ? 'light' : 'dark';
  // Only load Turnstile on the review screen, where the Send button lives.
  const captcha = useTurnstile(captchaRef, { language, theme, enabled: isReview && state.status !== 'done' });
  const tel = telHref();

  // Keep the draft for this browser tab only, so a reload never loses what was typed.
  useEffect(() => {
    if (state.status === 'done') removeStorage('sessionStorage', DRAFT_KEY);
    else writeStorage('sessionStorage', DRAFT_KEY, JSON.stringify(state.draft));
  }, [state.draft, state.status]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.step, state.status]);

  const setField = (field: TextField) => (value: string) => dispatch({ type: 'set', field, value });

  const goNext = () => {
    const problems = errorsForStep(state, state.step);
    dispatch({ type: 'next' });
    if (Object.keys(problems).length > 0) revealFirstProblem();
  };

  const send = async () => {
    const prepared = prepareSubmission(state, language);
    if (!prepared.ok) {
      dispatch({ type: 'submitFailure', error: { kind: 'validation', fields: prepared.error } });
      return;
    }
    const captchaOff = captcha.status === 'disabled';
    if (!captchaOff && !captcha.token) return;
    dispatch({ type: 'submitStart' });
    const result = await postAppointment({
      ...toPayload(state.draft, language),
      turnstileToken: captcha.token ?? '',
      website: honeypotRef.current?.value ?? '',
    });
    if (result.ok) {
      dispatch({ type: 'submitSuccess' });
    } else {
      captcha.reset();
      dispatch({ type: 'submitFailure', error: result.error });
      if (result.error.kind === 'validation') revealFirstProblem();
      else window.scrollTo({ top: 0 }); // the error banner sits above the step
    }
  };

  if (state.status === 'done') {
    return (
      <Container maxWidth="md">
        <SuccessView />
      </Container>
    );
  }

  const progress = ((state.step + 1) / STEPS.length) * 100;
  const sending = state.status === 'submitting';
  const canSend = (captcha.status === 'disabled' || Boolean(captcha.token)) && !sending;

  return (
    <>
      <Container maxWidth="md" sx={{ pt: { xs: 3, md: 5 }, pb: 6 }}>
        <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Typography component="h1" variant="overline" sx={{ color: 'secondary.main', fontSize: '1.15rem' }}>
            {t.wizard.pageTitle}
          </Typography>
          <Typography sx={{ fontWeight: 700, fontSize: '1.2rem' }} aria-live="polite">
            {interpolate(t.wizard.stepOf, { current: state.step + 1, total: STEPS.length })}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={progress}
          aria-label={interpolate(t.wizard.stepOf, { current: state.step + 1, total: STEPS.length })}
          sx={{ height: 12, borderRadius: '6px', mt: 1.5, mb: 4, bgcolor: 'divider', '& .MuiLinearProgress-bar': { borderRadius: '6px' } }}
        />

        {state.submitError ? (
          <Alert severity="error" sx={{ mb: 3 }}>
            {submitMessage(state.submitError, t.wizard.errors)}
          </Alert>
        ) : null}

        {stepId === 'service' ? (
          <ServiceStep selected={state.draft.services} errors={state.errors} onToggle={(service) => dispatch({ type: 'toggleService', service })} />
        ) : null}
        {stepId === 'when' ? (
          <WhenStep
            todayIso={state.todayIso}
            date={state.draft.date}
            timeSlot={state.draft.timeSlot}
            errors={state.errors}
            onChange={(field, value) => setField(field)(value)}
          />
        ) : null}
        {stepId === 'where' ? (
          <WhereStep
            city={state.draft.city}
            zip={state.draft.zip}
            street={state.draft.street}
            errors={state.errors}
            onChange={(field, value) => setField(field)(value)}
          />
        ) : null}
        {stepId === 'contact' ? (
          <ContactStep
            name={state.draft.name}
            phone={state.draft.phone}
            contactMethod={state.draft.contactMethod}
            errors={state.errors}
            onChange={(field, value) => setField(field)(value)}
          />
        ) : null}
        {isReview ? (
          <ReviewStep
            draft={state.draft}
            errors={state.errors}
            onEdit={(step) => dispatch({ type: 'goTo', step })}
            onNotes={setField('notes')}
            captchaRef={captchaRef}
            captchaStatus={captcha.status}
            onCaptchaRetry={captcha.retry}
            honeypotRef={honeypotRef}
          />
        ) : null}

        {tel ? (
          <Link href={tel} sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, mt: 5, minHeight: 48, fontSize: '1.2rem', fontWeight: 700 }}>
            <Phone aria-hidden="true" />
            {t.wizard.preferCall}
          </Link>
        ) : null}
      </Container>

      {/* Sticky action bar: Back and Next stay in the thumb zone on every screen. */}
      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          zIndex: 10,
          bgcolor: brand.navy,
          borderTop: '1px solid rgba(255,255,255,0.12)',
          py: 1.5,
          pb: 'calc(12px + env(safe-area-inset-bottom))',
        }}
      >
        <Container maxWidth="md">
          <Stack direction="row" spacing={1.5}>
            {state.step > 0 ? (
              <Button
                onClick={() => dispatch({ type: 'back' })}
                variant="outlined"
                size="large"
                startIcon={<ArrowBack />}
                disabled={sending}
                sx={{ flex: 1, color: '#fff', borderColor: 'rgba(255,255,255,0.6)', borderWidth: 2, '&:hover': { borderWidth: 2 } }}
              >
                {t.wizard.back}
              </Button>
            ) : null}
            {isReview ? (
              <Button
                onClick={() => void send()}
                variant="contained"
                size="large"
                endIcon={sending ? undefined : <Send />}
                disabled={!canSend}
                sx={{ flex: 2, '&.Mui-disabled': { bgcolor: 'rgba(216,25,41,0.45)', color: 'rgba(255,255,255,0.85)' } }}
              >
                {sending ? t.wizard.sending : t.wizard.send}
              </Button>
            ) : (
              <Button onClick={goNext} variant="contained" size="large" endIcon={<ArrowForward />} sx={{ flex: 2 }}>
                {t.wizard.next}
              </Button>
            )}
          </Stack>
        </Container>
      </Box>
    </>
  );
};

