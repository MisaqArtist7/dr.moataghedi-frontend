import { AboutDoctorSection } from "./AboutDoctorSection";
import { ContactCtaSection } from "./ContactCtaSection";
import { FaqSection } from "./FaqSection";
import { FloatingContactDial } from "./FloatingContactDial";
import { HeroSection } from "./HeroSection";
import { LandingFooter } from "./LandingFooter";
import { LandingHeader } from "./LandingHeader";
import { ProcessSection } from "./ProcessSection";
import { ServicesSection } from "./ServicesSection";
import { TestimonialsSection } from "./TestimonialsSection";

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <LandingHeader />
      <main className="flex-1">
        <HeroSection />
        <ServicesSection />
        <AboutDoctorSection />
        <ProcessSection />
        <TestimonialsSection />
        <FaqSection />
        <ContactCtaSection />
      </main>
      <LandingFooter />
      <FloatingContactDial />
    </div>
  );
}
