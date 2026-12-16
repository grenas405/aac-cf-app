import Container from '@mui/material/Container';
import { lazy, Suspense } from 'react';
import type { ServiceId } from '../../shared/services';
import { useHydrated } from '../ssr';
import { WizardHeader } from './WizardHeader';

/** The form is its own chunk: the home and service pages never download it. */
const EstimateWizard = lazy(() => import('./EstimateWizard').then((module) => ({ default: module.EstimateWizard })));

/** Same spacing as the wizard, so nothing jumps when it arrives. */
const Placeholder = () => (
  <Container maxWidth="md" sx={{ pt: { xs: 3, md: 5 }, pb: 6, minHeight: '70vh' }}>
    <WizardHeader step={0} />
  </Container>
);

/**
 * The form depends on this browser (a saved draft, today's date, ?service=), so it renders only
 * after hydration. The prerendered page carries the title and step 1 of 5.
 */
export const EstimatePage = ({ preselect }: { readonly preselect: ServiceId | null }) => {
  const hydrated = useHydrated();
  if (!hydrated) return <Placeholder />;
  return (
    <Suspense fallback={<Placeholder />}>
      <EstimateWizard preselect={preselect} />
    </Suspense>
  );
};
