import Box from '@mui/material/Box';
import { lazy, Suspense } from 'react';
import { EstimateWizard } from './estimate/EstimateWizard';
import { Footer } from './layout/Footer';
import { MobileActionBar } from './layout/MobileActionBar';
import { SkipLink } from './layout/SkipLink';
import { TopBar } from './layout/TopBar';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useRoute } from './routing/navigation';

/** The owner dashboard is a separate chunk: public visitors never download it. */
const AdminApp = lazy(() => import('./admin/AdminApp').then((module) => ({ default: module.AdminApp })));

/** Shell: header, current screen, footer. Each screen is a separate, small component. */
export const App = () => {
  const route = useRoute();
  const isHome = route.name === 'home';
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
  return (
    <>
      <SkipLink />
      <TopBar showSectionLinks={isHome} />
      <Box component="main" id="main" tabIndex={-1} sx={{ outline: 'none', minHeight: '60vh' }}>
        {route.name === 'home' ? <HomePage /> : null}
        {route.name === 'estimate' ? <EstimateWizard preselect={route.service} /> : null}
        {route.name === 'not_found' ? <NotFoundPage /> : null}
      </Box>
      {route.name === 'estimate' ? null : <Footer />}
      {isHome ? <MobileActionBar /> : null}
    </>
  );
};
