import { AboutDoctorSection } from "./AboutDoctorSection";
import { ContactCtaSection } from "./ContactCtaSection";
import { FaqSection } from "./FaqSection";
import { HeroSection } from "./HeroSection";
import { ProcessSection } from "./ProcessSection";
import { ServicesSection } from "./ServicesSection";
import { TestimonialsSection } from "./TestimonialsSection";

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <AboutDoctorSection />
      <ProcessSection />
      <TestimonialsSection />
      <FaqSection />
      <ContactCtaSection />
    </>
  );
}
