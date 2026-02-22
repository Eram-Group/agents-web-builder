import { setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/sections/HeroSection";
import KeyFeatures from "@/components/sections/KeyFeatures";
import HowItWorks from "@/components/sections/HowItWorks";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import ContactForm from "@/components/sections/ContactForm";
import PartnersCta from "@/components/sections/PartnersCta";
import Footer from "@/components/sections/Footer";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main>
      <HeroSection />
      <KeyFeatures />
      <HowItWorks />
      <WhyChooseUs />
      <ContactForm />
      <PartnersCta />
      <Footer />
    </main>
  );
}
