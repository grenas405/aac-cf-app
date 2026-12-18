import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import ArrowForward from '@mui/icons-material/ArrowForwardRounded';
import Email from '@mui/icons-material/EmailRounded';
import Facebook from '@mui/icons-material/Facebook';
import Info from '@mui/icons-material/InfoOutlined';
import Phone from '@mui/icons-material/PhoneRounded';
import WhatsApp from '@mui/icons-material/WhatsApp';
import type { ReactElement } from 'react';
import type { Language } from '../../shared/appointment';
import { business } from '../../shared/business';
import { formatDay } from '../../shared/dates';
import { interpolate } from '../../shared/i18n';
import { en } from '../../shared/legal/content/en';
import { es } from '../../shared/legal/content/es';
import { LEGAL_STATUS, LEGAL_VERSION, type LegalDocId } from '../../shared/legal/docs';
import type { LegalBlock, LegalContent, LegalDoc } from '../../shared/legal/types';
import { phoneLabel, telHref, whatsappHref } from '../contact';
import { localeFor, useLanguage } from '../prefs/language';
import { linkHandler } from '../routing/navigation';
import { estimateHref, legalHref } from '../routing/routes';

const CONTENT: Readonly<Record<Language, LegalContent>> = { en, es };

/** Every link here is a block of its own, at least 48 px tall, so it is easy to tap. */
const blockLink = { display: 'inline-flex', alignItems: 'center', gap: 1, minHeight: 48, fontSize: '1.15rem', fontWeight: 700 } as const;
const bodyText = { fontSize: '1.15rem', lineHeight: 1.65, maxWidth: '68ch' } as const;

const fill = (text: string): string => interpolate(text, { business: business.name });

type ContactLink = { readonly key: string; readonly href: string; readonly label: string; readonly icon: ReactElement; readonly external?: boolean };

/** The ways to reach the business, from business.ts. Facebook and the form are always there. */
const ContactLinks = () => {
  const { t, language } = useLanguage();
  const copy = t.legal;
  const tel = telHref();
  const phone = phoneLabel();
  const whatsapp = whatsappHref();
  const whatsappLabel = phoneLabel(business.whatsapp);
  const form = estimateHref(language);
  const links: ContactLink[] = [
    ...(tel && phone ? [{ key: 'phone', href: tel, label: interpolate(copy.contactPhone, { phone }), icon: <Phone aria-hidden="true" /> }] : []),
    ...(whatsapp && whatsappLabel
      ? [{ key: 'whatsapp', href: whatsapp, label: interpolate(copy.contactWhatsapp, { phone: whatsappLabel }), icon: <WhatsApp aria-hidden="true" />, external: true }]
      : []),
    ...(business.email ? [{ key: 'email', href: `mailto:${business.email}`, label: interpolate(copy.contactEmail, { email: business.email }), icon: <Email aria-hidden="true" /> }] : []),
    { key: 'facebook', href: business.facebookUrl, label: copy.contactFacebook, icon: <Facebook aria-hidden="true" />, external: true },
    { key: 'form', href: form, label: copy.contactForm, icon: <ArrowForward aria-hidden="true" /> },
  ];
  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1 }}>
      {links.map((link) => (
        <li key={link.key}>
          <Link
            href={link.href}
            color="secondary"
            sx={blockLink}
            {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : link.key === 'form' ? { onClick: linkHandler(link.href) } : {})}
          >
            {link.icon}
            {link.label}
          </Link>
        </li>
      ))}
    </Box>
  );
};

const Block = ({ block }: { readonly block: LegalBlock }) => {
  const { language } = useLanguage();
  switch (block.kind) {
    case 'p':
      return <Typography sx={{ ...bodyText, mt: 2 }}>{fill(block.text)}</Typography>;
    case 'list':
      return (
        <Box component="ul" sx={{ ...bodyText, mt: 2, mb: 0, pl: 3.5, '& li + li': { mt: 1 } }}>
          {block.items.map((item) => (
            <li key={item}>{fill(item)}</li>
          ))}
        </Box>
      );
    case 'contact':
      return <ContactLinks />;
    case 'link': {
      const href = legalHref(language, block.doc);
      return (
        <Box sx={{ mt: 2 }}>
          <Link href={href} onClick={linkHandler(href)} color="secondary" sx={blockLink}>
            {fill(block.text)}
            <ArrowForward aria-hidden="true" />
          </Link>
        </Box>
      );
    }
  }
};

const Notice = ({ children }: { readonly children: string }) => (
  <Box
    role="note"
    sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', mt: 3, p: 2.5, borderRadius: '16px', border: '2px solid', borderColor: 'secondary.main', bgcolor: 'background.paper' }}
  >
    <Info aria-hidden="true" sx={{ color: 'secondary.main', mt: 0.25 }} />
    <Typography sx={{ fontSize: '1.15rem', fontWeight: 700 }}>{children}</Typography>
  </Box>
);

const Document = ({ doc, content }: { readonly doc: LegalDocId; readonly content: LegalDoc }) => {
  const { t, language } = useLanguage();
  const updated = formatDay(LEGAL_VERSION, localeFor(language), { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <>
      <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: '1.1rem' }}>
        {t.legal.updated} <time dateTime={LEGAL_VERSION}>{updated}</time>
      </Typography>
      {LEGAL_STATUS[doc][language] === 'draft' ? <Notice>{t.legal.draft}</Notice> : null}

      <Box sx={{ mt: 4, display: 'grid', gap: 1.5 }}>
        {content.summary.map((line) => (
          <Typography key={line} sx={{ fontSize: { xs: '1.3rem', md: '1.4rem' }, fontWeight: 600, lineHeight: 1.5, maxWidth: '60ch' }}>
            {fill(line)}
          </Typography>
        ))}
      </Box>

      <Box component="nav" aria-labelledby="legal-contents" sx={{ mt: 5, p: { xs: 2.5, md: 3 }, borderRadius: '16px', border: '1px solid', borderColor: 'divider' }}>
        <Typography id="legal-contents" variant="h2" sx={{ fontSize: '1.5rem' }}>{t.legal.contents}</Typography>
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1, columns: { md: 2 }, columnGap: 4 }}>
          {content.sections.map((section) => (
            <Box component="li" key={section.id} sx={{ breakInside: 'avoid' }}>
              <Link href={`#${section.id}`} color="secondary" sx={{ ...blockLink, fontWeight: 600, py: 0.75 }}>
                {fill(section.heading)}
              </Link>
            </Box>
          ))}
        </Box>
      </Box>

      {content.sections.map((section) => (
        <Box component="section" key={section.id} aria-labelledby={section.id} sx={{ mt: { xs: 5, md: 6 } }}>
          <Typography id={section.id} variant="h2" sx={{ fontSize: { xs: '1.7rem', md: '2rem' }, scrollMarginTop: '96px' }}>
            {fill(section.heading)}
          </Typography>
          {section.blocks.map((block, index) => (
            <Block key={`${section.id}-${index}`} block={block} />
          ))}
        </Box>
      ))}
    </>
  );
};

/** The other language's page, for a document not yet written in this one. */
const NotWritten = ({ doc }: { readonly doc: LegalDocId }) => {
  const { t, language } = useLanguage();
  const otherLanguage: Language = language === 'en' ? 'es' : 'en';
  const href = legalHref(otherLanguage, doc);
  return (
    <>
      <Notice>{t.legal.notWritten}</Notice>
      <Box sx={{ mt: 2 }}>
        <Link href={href} onClick={linkHandler(href)} color="secondary" sx={blockLink} hrefLang={otherLanguage}>
          {t.legal.readOther}
          <ArrowForward aria-hidden="true" />
        </Link>
      </Box>
    </>
  );
};

export type LegalPageProps = { readonly doc: LegalDocId };

/** Privacy policy, terms and accessibility statement. A lazy chunk: only these pages load the text. */
export const LegalPage = ({ doc }: LegalPageProps) => {
  const { t, language } = useLanguage();
  const content = CONTENT[language][doc];
  return (
    <Container maxWidth="md" sx={{ pt: { xs: 4, md: 6 }, pb: { xs: 8, md: 12 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: '2.4rem', md: '3.2rem' }, textWrap: 'balance' }}>
        {t.legal.docs[doc].name}
      </Typography>
      {content ? <Document doc={doc} content={content} /> : <NotWritten doc={doc} />}
    </Container>
  );
};
