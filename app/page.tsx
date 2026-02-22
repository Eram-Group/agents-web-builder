import HeroSection from "@/components/HeroSection";
import ServicesGrid from "@/components/ServicesGrid";
import HowItWorks from "@/components/HowItWorks";
import WhyChooseUs from "@/components/WhyChooseUs";
import ContactForm from "@/components/ContactForm";
import PartnersCta from "@/components/PartnersCta";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <ServicesGrid />
      <HowItWorks />
      <WhyChooseUs />
      <ContactForm />
      <PartnersCta />
      <Footer />
    </main>
  );
}
