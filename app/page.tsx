import HeroSection from "./components/HeroSection";
import KeyFeatures from "./components/KeyFeatures";
import HowItWorks from "./components/HowItWorks";
import WhyChooseUs from "./components/WhyChooseUs";
import ContactPartners from "./components/ContactPartners";
import DownloadCta from "./components/DownloadCta";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <KeyFeatures />
      <HowItWorks />
      <WhyChooseUs />
      <ContactPartners />
      <DownloadCta />
      <Footer />
    </main>
  );
}
