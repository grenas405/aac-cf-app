import Box from '@mui/material/Box';
import { lazy, Suspense } from 'react';
import { EstimatePage } from './estimate/EstimatePage';
import { Footer } from './layout/Footer';
import { MobileActionBar } from './layout/MobileActionBar';
import { SkipLink } from './layout/SkipLink';
import { SpanishSuggestion } from './layout/SpanishSuggestion';
import { TopBar } from './layout/TopBar';
import { HomePage } from './pages/HomePage';
import { LegalPageOutlet } from './pages/legalSlot';
import { NotFoundPage } from './pages/NotFoundPage';
import { ServicePage } from './pages/ServicePage';
import { useLanguage } from './prefs/language';
import { useRoute } from './routing/navigation';
import { useDocumentHead } from './routing/useDocumentHead';

/** The owner dashboard is a separate chunk: public visitors never download it. */
const AdminApp = lazy(() => import('./admin/AdminApp').then((module) => ({ default: module.AdminApp })));

/** Shell: header, current screen, footer. Each screen is a separate, small component. */
export const App = () => {
  const route = useRoute();
  const { language } = useLanguage();
  useDocumentHead(route, language);

  if (route.name === 'admin' || route.name === 'admin_request') {
    return (
      <>
        <SkipLink />
        <Suspense fallback={null}>
          <AdminApp route={route} />
        </Suspense>
      </>
    );
  }
  const isHome = route.name === 'home';
  return (
    <>
      <SkipLink />
      <TopBar showSectionLinks={isHome} />
      <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none', minHeight: '60vh' }}>
        {route.name === 'home' ? <HomePage /> : null}
        {route.name === 'service' ? <ServicePage service={route.service} /> : null}
        {route.name === 'estimate' ? <EstimatePage preselect={route.service} /> : null}
        {route.name === 'legal' ? (
          <Suspense fallback={<Box sx={{ minHeight: '100vh' }} />}>
            <LegalPageOutlet doc={route.doc} />
          </Suspense>
        ) : null}
        {route.name === 'not_found' ? <NotFoundPage /> : null}
      </Box>
      {route.name === 'estimate' ? null : <Footer />}
      {isHome || route.name === 'service' || route.name === 'legal' ? <MobileActionBar /> : null}
      <SpanishSuggestion />
    </>
  );
};
