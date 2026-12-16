import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import Check from '@mui/icons-material/CheckCircleRounded';
import Close from '@mui/icons-material/CloseRounded';
import { serviceImage, type ServiceId } from '../../shared/services';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref } from '../routing/routes';

type Props = { readonly service: ServiceId | null; readonly onClose: () => void };

/** Details for one trade, then a direct path into the estimate form with it pre-selected. */
export const ServiceDialog = ({ service, onClose }: Props) => {
  const { t } = useLanguage();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  if (!service) return null;
  const copy = t.services.items[service];
  const href = estimateHref(service);

  return (
    <Dialog open onClose={onClose} fullScreen={fullScreen} maxWidth="sm" fullWidth aria-labelledby="service-dialog-title">
      <IconButton
        onClick={onClose}
        aria-label={t.services.close}
        sx={{
          position: 'absolute',
          zIndex: 1,
          top: 12,
          right: 12,
          width: 56,
          height: 56,
          bgcolor: 'rgba(12,27,40,0.85)',
          color: '#fff',
          '&:hover': { bgcolor: 'rgba(12,27,40,0.95)' },
        }}
      >
        <Close sx={{ fontSize: 30 }} />
      </IconButton>

      {/* The photo scrolls with the text so small phones keep room for the details. */}
      <DialogContent sx={{ p: 0 }}>
        <ResponsiveImage
          name={serviceImage(service)}
          alt={copy.alt}
          sizes="(min-width: 600px) 600px, 100vw"
          sx={{ aspectRatio: '16 / 10' }}
        />
        <Box sx={{ px: 3, pt: 3, pb: 1 }}>
          <Typography id="service-dialog-title" variant="h3" component="h2">{copy.title}</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 1 }}>{copy.short}</Typography>
          <Typography variant="h6" component="h3" sx={{ mt: 3 }}>{t.services.includes}</Typography>
          <List>
            {copy.details.map((line) => (
              <ListItem key={line} disableGutters sx={{ alignItems: 'flex-start' }}>
                <ListItemIcon sx={{ minWidth: 44, mt: 0.5 }}>
                  <Check sx={{ color: 'success.main', fontSize: 28 }} />
                </ListItemIcon>
                <ListItemText primary={line} slotProps={{ primary: { sx: { fontSize: '1.2rem' } } }} />
              </ListItem>
            ))}
          </List>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{ p: { xs: 2, sm: 3 }, gap: 1.5, borderTop: '1px solid', borderColor: 'divider', '& > :not(style) ~ :not(style)': { ml: 0 } }}
      >
        {/* On phones the large ✕ already closes; the one big action stays clear. */}
        <Button onClick={onClose} variant="outlined" color="secondary" size="large" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
          {t.services.close}
        </Button>
        <Button
          href={href}
          onClick={(event) => {
            onClose();
            linkHandler(href)(event);
          }}
          variant="contained"
          size="large"
          endIcon={<ArrowForward />}
          sx={{ flex: 1 }}
        >
          {t.services.request}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
