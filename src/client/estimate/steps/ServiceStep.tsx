import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import type { FieldErrors } from '../../../shared/appointment';
import { photoUrl } from '../../../shared/images';
import { SERVICE_IDS, serviceImage, type ServiceId } from '../../../shared/services';
import { ChoiceButton } from '../../components/ChoiceButton';
import { useLanguage } from '../../prefs/language';
import { FieldMessage } from '../../components/FieldMessage';
import { errorText } from '../messages';
import { StepHeading } from '../StepHeading';

type Props = {
  readonly selected: readonly ServiceId[];
  readonly errors: FieldErrors;
  readonly onToggle: (service: ServiceId) => void;
};

/** Photo cards: people recognize the work even if they don't know the trade's name. */
export const ServiceStep = ({ selected, errors, onToggle }: Props) => {
  const { t } = useLanguage();
  return (
    <section aria-labelledby="step-service">
      <StepHeading id="step-service" title={t.wizard.steps.service.title} hint={t.wizard.steps.service.hint} />
      <FieldMessage text={errorText(t, 'services', errors.services)} />
      <Grid container spacing={{ xs: 1.5, sm: 2 }} sx={{ mt: 3 }} role="group" aria-labelledby="step-service">
        {SERVICE_IDS.map((id) => {
          const copy = t.services.items[id];
          return (
            <Grid key={id} size={{ xs: 6, md: 4 }}>
              <ChoiceButton
                kind="checkbox"
                selected={selected.includes(id)}
                onClick={() => onToggle(id)}
                label={copy.title}
                media={
                  <Box
                    component="img"
                    src={photoUrl(serviceImage(id), 480, 'webp')}
                    alt=""
                    width={480}
                    height={360}
                    loading="lazy"
                    sx={{ width: '100%', height: 'auto', aspectRatio: '4 / 3', objectFit: 'cover' }}
                  />
                }
              />
            </Grid>
          );
        })}
      </Grid>
    </section>
  );
};
