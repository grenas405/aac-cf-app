import type { LegalContent } from '../types';

/**
 * English legal pages. DRAFT: not yet reviewed by an attorney (privacy, terms) or backed by a
 * manual accessibility audit (accessibility). See docs/plans/legal-pages.md.
 *
 * Every statement about the website must match what the code really does. When a change adds a form
 * field, a third-party script, analytics, an email or SMS service, or changes how long data is kept,
 * update this text and LEGAL_VERSION in the same change.
 */
export const en: LegalContent = {
  privacy: {
    summary: [
      'We use your information only to answer your estimate request and to do the work you ask for.',
      'We do not sell it. This website has no ads, no tracking and no analytics.',
      'You can ask us to see, correct or delete your information at any time.',
    ],
    sections: [
      {
        id: 'who-we-are',
        heading: 'Who we are',
        blocks: [
          {
            kind: 'p',
            text: '{business} is a remodeling contractor in the Oklahoma City metro. This policy covers this website and the estimate requests sent through it. "We", "us" and "our" mean {business}.',
          },
          { kind: 'p', text: 'To ask about your information, contact us:' },
          { kind: 'contact' },
        ],
      },
      {
        id: 'what-we-collect',
        heading: 'What we collect when you ask for an estimate',
        blocks: [
          { kind: 'p', text: 'When you send the estimate form, we receive:' },
          {
            kind: 'list',
            items: [
              'The work you need, for example concrete or tile.',
              'The day and time you would like us to visit.',
              'Where the work is: your city and ZIP code, and your street address if you give it.',
              'Your name and phone number.',
              'How you want us to reach you: a call, a text or WhatsApp.',
              'The language you used on the form, English or Spanish.',
              'Anything you write in the notes.',
            ],
          },
          {
            kind: 'p',
            text: 'We need these to know if we serve your area, to plan the visit and to reach you. The street address and the notes are optional.',
          },
          {
            kind: 'p',
            text: 'We also add our own notes to your request, such as when we called you and when the visit is.',
          },
        ],
      },
      {
        id: 'collected-automatically',
        heading: 'What is collected automatically',
        blocks: [
          {
            kind: 'p',
            text: 'Like every website, the computers that run this site see your IP address (the address of your internet connection) and basic details about your browser when you visit. Our hosting company, Cloudflare, uses them to deliver the pages, keep the site secure, and stop too many form sends from the same connection. Cloudflare keeps short-term records of these visits.',
          },
          {
            kind: 'p',
            text: 'Our own records note that a request arrived, with a reference number. They do not include your name, phone number or address.',
          },
          {
            kind: 'p',
            text: 'We do not use analytics, advertising trackers, the Facebook pixel or any other tracking tool.',
          },
        ],
      },
      {
        id: 'saved-in-your-browser',
        heading: 'What is saved in your browser',
        blocks: [
          {
            kind: 'p',
            text: 'This site does not use cookies for visitors. It saves three small things in your own browser. They stay on your device and are never sent to us:',
          },
          {
            kind: 'list',
            items: [
              'Your language choice, English or Spanish.',
              'Your choice of a dark or a light screen.',
              'Your answers on the estimate form while you fill it in, so you do not lose them if you open another page. They are removed when you send the form or close the tab.',
            ],
          },
          { kind: 'p', text: 'You can remove them at any time by clearing your browser’s data for this site.' },
        ],
      },
      {
        id: 'how-we-use-it',
        heading: 'How we use your information',
        blocks: [
          {
            kind: 'list',
            items: [
              'To contact you about your request, the way you chose.',
              'To plan and do the estimate visit, and the work if you hire us.',
              'To keep a record of the jobs we have done.',
              'To protect the site and the form from spam and abuse.',
            ],
          },
          {
            kind: 'p',
            text: 'We do not use your information for advertising, and we do not add you to a marketing list. We will not message you about anything other than your request unless you ask us to.',
          },
        ],
      },
      {
        id: 'who-else-sees-it',
        heading: 'Who else sees it',
        blocks: [
          { kind: 'p', text: 'We do not sell or rent your information, and we do not share it for advertising.' },
          {
            kind: 'p',
            text: 'Cloudflare runs this website for us. It hosts the pages and the database where requests are saved. It may also deliver a copy of your request to our own email inbox, and run a check on the form that tells people apart from spam programs (Cloudflare Turnstile). Cloudflare has its own privacy policy for the information it handles.',
          },
          {
            kind: 'p',
            text: 'We may also share information when the law requires it, such as a court order, or to protect someone’s safety.',
          },
        ],
      },
      {
        id: 'other-websites',
        heading: 'Other websites',
        blocks: [
          {
            kind: 'p',
            text: 'Our Facebook page and WhatsApp are run by other companies. When you use them, their privacy policies apply. Nothing from Facebook loads on this website.',
          },
        ],
      },
      {
        id: 'how-long-we-keep-it',
        heading: 'How long we keep it',
        blocks: [
          {
            kind: 'p',
            text: 'We keep your request as long as we need it to answer you, do the work and keep a record of our jobs. We are choosing a fixed period, and this page will say it once it is set. You can ask us to delete your request sooner.',
          },
        ],
      },
      {
        id: 'your-choices',
        heading: 'Your choices',
        blocks: [
          { kind: 'p', text: 'You can ask us to:' },
          {
            kind: 'list',
            items: [
              'Tell you what information we have about you.',
              'Correct it if it is wrong.',
              'Delete it.',
              'Stop contacting you.',
            ],
          },
          {
            kind: 'p',
            text: 'Contact us any of the ways listed under "Who we are". We may ask you to confirm your phone number, so we know the request really comes from you. We will answer within 30 days, and we will not treat you differently for asking.',
          },
        ],
      },
      {
        id: 'security',
        heading: 'How we protect it',
        blocks: [
          {
            kind: 'p',
            text: 'The whole site uses a secure (HTTPS) connection. Only the business owner can see requests, using a password. This site never asks for card numbers, bank details or Social Security numbers. No system is perfectly secure, but we take care to protect your information.',
          },
        ],
      },
      {
        id: 'children',
        heading: 'Children',
        blocks: [
          {
            kind: 'p',
            text: 'This site is for adults arranging work on a home. We do not knowingly collect information from children under 13. If you think a child has sent us their information, contact us and we will delete it.',
          },
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to this policy',
        blocks: [
          {
            kind: 'p',
            text: 'When we change this policy, we update the date at the top of this page. If a change affects how we use information we already have, we will say so clearly here.',
          },
          { kind: 'link', doc: 'terms', text: 'Read our Terms and Conditions' },
        ],
      },
    ],
  },

  terms: {
    summary: [
      'The estimate is free, and you do not have to hire us.',
      'Sending the form asks for a visit. It is not booked until we confirm it with you.',
      'Any work we do is agreed with you in writing, and that agreement comes first.',
    ],
    sections: [
      {
        id: 'about-these-terms',
        heading: 'About these terms',
        blocks: [
          {
            kind: 'p',
            text: 'These terms cover your use of this website and the estimate requests you send through it. By using the site or sending the form, you agree to them. If you do not agree, please do not use the site. "We", "us" and "our" mean {business}.',
          },
        ],
      },
      {
        id: 'free-estimates',
        heading: 'Free estimates',
        blocks: [
          {
            kind: 'list',
            items: [
              'The estimate is free. You do not have to hire us after the visit.',
              'Sending the form asks for a visit. It is not booked until we confirm the day and time with you.',
              'The day and time you choose are a preference. If we cannot come then, we will offer another time.',
              'We may not be able to take every job, for example if it is outside our service area.',
            ],
          },
        ],
      },
      {
        id: 'estimates-are-not-contracts',
        heading: 'An estimate is not a contract',
        blocks: [
          {
            kind: 'p',
            text: 'An estimate is our price for the work we saw on the visit. It is not a contract. Before any work starts, we agree with you in writing on the work, the price, the schedule, how you pay and any warranty. That written agreement is what counts. If it says something different from this website, the written agreement wins.',
          },
        ],
      },
      {
        id: 'your-information',
        heading: 'Your information',
        blocks: [
          {
            kind: 'p',
            text: 'Please give correct details, so we can reach you and find the job. Do not send a request for someone else without their permission. Our Privacy Policy explains what we do with your information.',
          },
          { kind: 'link', doc: 'privacy', text: 'Read our Privacy Policy' },
        ],
      },
      {
        id: 'how-we-contact-you',
        heading: 'How we contact you',
        blocks: [
          {
            kind: 'p',
            text: 'By sending the form, you agree that we may contact you about your request the way you chose: a call, a text message or WhatsApp. These are personal messages from us, not automated marketing. Your phone company’s usual message and data rates may apply. You can ask us to stop at any time, in a reply or a call.',
          },
        ],
      },
      {
        id: 'using-this-website',
        heading: 'Using this website',
        blocks: [
          { kind: 'p', text: 'Please do not:' },
          {
            kind: 'list',
            items: [
              'Send false or spam requests.',
              'Try to get into parts of the site that are not public, or interfere with how it works.',
              'Use automated programs to send the form or to copy the site.',
            ],
          },
          { kind: 'p', text: 'We may block requests that break these rules.' },
        ],
      },
      {
        id: 'information-on-this-site',
        heading: 'Information on this site',
        blocks: [
          {
            kind: 'p',
            text: 'We try to keep the information on this site correct, but it describes our services in general. It is not a promise about a particular job. The pictures show the kind of work we do; some are illustrations, not photos of our own finished jobs. Our services, service area and availability may change.',
          },
        ],
      },
      {
        id: 'our-name-and-content',
        heading: 'Our name and content',
        blocks: [
          {
            kind: 'p',
            text: 'The {business} name, logo, text and pictures on this site belong to us or are used with permission. Please do not copy them for business use without asking us.',
          },
        ],
      },
      {
        id: 'other-websites',
        heading: 'Other websites',
        blocks: [
          {
            kind: 'p',
            text: 'Links to Facebook, WhatsApp and other sites are there to help you. We do not control those sites, and their own terms apply.',
          },
        ],
      },
      {
        id: 'the-website-itself',
        heading: 'The website itself',
        blocks: [
          {
            kind: 'p',
            text: 'We provide this website as it is. We do our best to keep it working and correct, but we cannot promise it will always be available or free of mistakes. As far as the law allows, we are not responsible for losses that come from using the website itself. This does not limit a written agreement for work we do for you, or any right you have under Oklahoma law that cannot be limited.',
          },
        ],
      },
      {
        id: 'oklahoma-law',
        heading: 'Oklahoma law',
        blocks: [
          {
            kind: 'p',
            text: 'These terms are governed by the laws of the State of Oklahoma. Any dispute about them will be handled in the courts of Oklahoma County, Oklahoma, unless the law says otherwise.',
          },
        ],
      },
      {
        id: 'changes-and-questions',
        heading: 'Changes and questions',
        blocks: [
          {
            kind: 'p',
            text: 'We may update these terms. The date at the top of this page shows when they last changed. If you have a question, contact us:',
          },
          { kind: 'contact' },
        ],
      },
    ],
  },

  accessibility: {
    summary: [
      'We want everyone to be able to use this website and ask for an estimate, including people who use a screen reader, a keyboard, large text or a phone.',
      'Our goal is to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. We have not yet finished a full check by hand, so today the site partly meets that goal.',
      'If anything gets in your way, tell us, and we will help you another way.',
    ],
    sections: [
      {
        id: 'what-we-have-done',
        heading: 'What we have done',
        blocks: [
          {
            kind: 'list',
            items: [
              'Large text in Atkinson Hyperlegible, a typeface made to be easy to read for people with low vision.',
              'Large buttons and links, at least 44 by 44 pixels, so they are easy to tap.',
              'The estimate form asks one question per screen and uses pictures for choices, so there is little typing.',
              'Every page in English and Spanish, marked with its language so screen readers use the right voice.',
              'A dark and a light screen, with text contrast checked in both.',
              'A "Skip to main content" link, headings in order, a label on every form field, and error messages that screen readers announce.',
              'Animations are turned off when your device is set to reduce motion.',
              'Pages can be read without JavaScript. The estimate form needs it.',
            ],
          },
        ],
      },
      {
        id: 'how-we-check',
        heading: 'How we check',
        blocks: [
          {
            kind: 'p',
            text: 'Automated tests open our pages on four screen sizes (two phones, a tablet and a computer), with a dark and a light screen, in English and in Spanish. They look for accessibility problems with the axe tool, and for buttons that are too small and pages that scroll sideways.',
          },
          {
            kind: 'p',
            text: 'Automated tests find only some problems. We plan a full check by hand, with a keyboard, with screen readers (VoiceOver and NVDA) and with zoom up to 400%. This page will list the results and the date.',
          },
        ],
      },
      {
        id: 'known-problems',
        heading: 'Known problems',
        blocks: [
          {
            kind: 'list',
            items: [
              'The estimate form may use a check that stops spam programs (Cloudflare Turnstile). Cloudflare runs it, not us. If it blocks you, contact us another way and we will take your request.',
              'Our Facebook page is run by Facebook, and its accessibility is outside our control.',
              'We will add here anything our check by hand finds, with the date we plan to fix it.',
            ],
          },
        ],
      },
      {
        id: 'other-ways-to-reach-us',
        heading: 'Other ways to ask for an estimate',
        blocks: [
          { kind: 'p', text: 'You never have to use the form. You can reach us any of these ways:' },
          { kind: 'contact' },
        ],
      },
      {
        id: 'tell-us-about-a-problem',
        heading: 'Tell us about a problem',
        blocks: [
          {
            kind: 'p',
            text: 'If something on this site is hard to use, please tell us, using any of the ways above. Say which page and what happened, and how we can best reach you. We will reply within 5 business days, and help you with what you need in the meantime.',
          },
        ],
      },
      {
        id: 'the-standard-we-use',
        heading: 'The standard we use',
        blocks: [
          {
            kind: 'p',
            text: 'We follow the Web Content Accessibility Guidelines (WCAG) 2.2, level AA, published by the World Wide Web Consortium (W3C). These guidelines explain how to make websites easier to use for people with disabilities.',
          },
        ],
      },
    ],
  },
};
