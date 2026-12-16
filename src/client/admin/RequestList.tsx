import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { APPOINTMENT_STATUSES, isStatusFilter, STATUS_FILTERS, type AdminAppointment, type AdminPage, type StatusFilter } from '../../shared/admin';
import { interpolate } from '../../shared/i18n';
import { localeFor, useLanguage } from '../prefs/language';
import { readStorage, writeStorage } from '../prefs/storage';
import { linkHandler } from '../routing/navigation';
import { adminRequestHref } from '../routing/routes';
import { fetchPage } from './api';
import { ContactButtons } from './ContactButtons';
import { placeLabel, receivedLabel, serviceNames, visitLabel } from './format';
import { adminErrorText } from './messages';
import { RequestBadges } from './RequestBadges';
import { useAdminLoad } from './useAdminLoad';

const RequestCard = ({ appointment }: { readonly appointment: AdminAppointment }) => {
  const { t, language } = useLanguage();
  const locale = localeFor(language);
  const href = adminRequestHref(appointment.id);
  return (
    <Card component="article" variant="outlined" aria-labelledby={`req-${appointment.id}`}>
      <CardContent sx={{ display: 'grid', gap: 1.5, p: { xs: 2, sm: 3 } }}>
        <Typography id={`req-${appointment.id}`} variant="h3" component="h2" sx={{ fontSize: '1.5rem' }}>
          <Link href={href} onClick={linkHandler(href)} sx={{ display: 'inline-block', minHeight: 44, py: 0.5 }}>
            {appointment.name}
          </Link>
        </Typography>
        <RequestBadges appointment={appointment} />
        <Typography sx={{ fontWeight: 700 }}>{serviceNames(t, appointment)}</Typography>
        <Typography>
          {t.admin.visit}: {visitLabel(t, locale, appointment)}
        </Typography>
        <Typography>
          {t.admin.place}: {placeLabel(t, appointment)}
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: '1rem' }}>
          {interpolate(t.admin.received, { date: receivedLabel(locale, appointment.createdAt) })}
        </Typography>
        <ContactButtons appointment={appointment} />
      </CardContent>
    </Card>
  );
};

type Extra = { readonly key: string; readonly page: AdminPage };

/** The chosen tab survives opening a request and coming back (for this browser tab only). */
const FILTER_KEY = 'aac-admin-filter';
const initialFilter = (): StatusFilter => {
  const saved = readStorage('sessionStorage', FILTER_KEY);
  return isStatusFilter(saved) ? saved : 'new';
};

export const RequestList = ({ onUnauthorized }: { readonly onUnauthorized: () => void }) => {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<StatusFilter>(initialFilter);
  const first = useAdminLoad(filter, () => fetchPage(filter, null), onUnauthorized);
  // "Show more" pages, tagged with the filter they belong to.
  const [extra, setExtra] = useState<readonly Extra[]>([]);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const firstPage = first.result?.ok ? first.result.value : null;
  const pages = firstPage ? [firstPage, ...extra.filter((e) => e.key === filter).map((e) => e.page)] : [];
  const items = pages.flatMap((page) => page.items);
  const next = pages[pages.length - 1]?.next ?? null;
  const counts = firstPage?.counts;
  const total = counts ? APPOINTMENT_STATUSES.reduce((sum, status) => sum + counts[status], 0) : null;

  const changeFilter = (value: StatusFilter) => {
    setFilter(value);
    writeStorage('sessionStorage', FILTER_KEY, value);
    setExtra([]);
    setMoreError(null);
  };

  const loadMore = async () => {
    if (!next) return;
    setLoadingMore(true);
    setMoreError(null);
    const result = await fetchPage(filter, next);
    setLoadingMore(false);
    if (result.ok) setExtra((list) => [...list, { key: filter, page: result.value }]);
    else if (result.error === 'unauthorized') onUnauthorized();
    else setMoreError(adminErrorText(t, result.error));
  };

  const tabLabel = (status: StatusFilter): string => {
    const count = status === 'all' ? total : counts?.[status];
    return count === null || count === undefined ? t.admin.statuses[status] : `${t.admin.statuses[status]} (${count})`;
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h1" component="h1" sx={{ fontSize: { xs: '2.25rem', md: '2.75rem' } }}>
        {t.admin.title}
      </Typography>

      {firstPage && firstPage.unsent > 0 ? (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {interpolate(t.admin.unsent, { count: firstPage.unsent })}
        </Alert>
      ) : null}

      <Tabs
        value={filter}
        onChange={(_event, value: StatusFilter) => changeFilter(value)}
        variant="scrollable"
        allowScrollButtonsMobile
        textColor="secondary"
        indicatorColor="secondary"
        aria-label={t.admin.filterLabel}
        sx={{ mt: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        {STATUS_FILTERS.map((status) => (
          <Tab key={status} value={status} label={tabLabel(status)} sx={{ minHeight: 48, fontSize: '1.05rem' }} />
        ))}
      </Tabs>

      <Box role="region" aria-live="polite" aria-busy={first.result === null} sx={{ mt: 3 }}>
        {first.result === null ? <Typography>{t.admin.loading}</Typography> : null}
        {first.result && !first.result.ok ? (
          <Alert severity="error" action={<Button color="inherit" onClick={first.reload} sx={{ minHeight: 44 }}>{t.admin.retry}</Button>}>
            {adminErrorText(t, first.result.error)}
          </Alert>
        ) : null}
        {firstPage && items.length === 0 ? <Typography sx={{ color: 'text.secondary' }}>{t.admin.empty}</Typography> : null}
        <Stack spacing={2}>
          {items.map((appointment) => (
            <RequestCard key={appointment.id} appointment={appointment} />
          ))}
        </Stack>
        {moreError ? <Alert severity="error" sx={{ mt: 2 }}>{moreError}</Alert> : null}
        {next ? (
          <Button onClick={() => void loadMore()} disabled={loadingMore} variant="outlined" color="secondary" size="large" fullWidth sx={{ mt: 3, minHeight: 52 }}>
            {loadingMore ? t.admin.loading : t.admin.loadMore}
          </Button>
        ) : null}
      </Box>
    </Container>
  );
};
