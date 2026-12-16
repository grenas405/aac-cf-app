import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ExpandMore from '@mui/icons-material/ExpandMoreRounded';
import { Section } from '../components/Section';
import { SectionHeading } from '../components/SectionHeading';
import { useLanguage } from '../prefs/language';

export const Faq = () => {
  const { t } = useLanguage();
  return (
    <Section id="faq" labelledBy="faq-title">
      <SectionHeading id="faq-title" eyebrow={t.faq.eyebrow} title={t.faq.title} />
      <Stack spacing={1.5} sx={{ maxWidth: 860 }}>
        {t.faq.items.map((item, index) => (
          <Accordion key={item.q} disableGutters elevation={0} sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <AccordionSummary expandIcon={<ExpandMore sx={{ fontSize: 32 }} />} id={`faq-${index}-q`} aria-controls={`faq-${index}-a`}>
              <Typography component="h3" sx={{ fontWeight: 700, fontSize: '1.25rem' }}>{item.q}</Typography>
            </AccordionSummary>
            <AccordionDetails id={`faq-${index}-a`} sx={{ px: 2.5, pb: 3 }}>
              <Typography sx={{ color: 'text.secondary' }}>{item.a}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </Section>
  );
};
