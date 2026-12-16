import { Faq } from '../sections/Faq';
import { FinalCta } from '../sections/FinalCta';
import { Hero } from '../sections/Hero';
import { HowItWorks } from '../sections/HowItWorks';
import { OklahomaWeather } from '../sections/OklahomaWeather';
import { Reviews } from '../sections/Reviews';
import { ServiceArea } from '../sections/ServiceArea';
import { Services } from '../sections/Services';
import { WhyUs } from '../sections/WhyUs';

export const HomePage = () => (
  <>
    <Hero />
    <Services />
    <HowItWorks />
    <WhyUs />
    <OklahomaWeather />
    <ServiceArea />
    <Reviews />
    <Faq />
    <FinalCta />
  </>
);
