import { getTranslations } from "next-intl/server";

interface FeatureRowProps {
  title: string;
  description: string;
  phoneImage: string;
  phoneAlt: string;
  ornament: string;
  reversed?: boolean;
}

function FeatureRow({
  title,
  description,
  phoneImage,
  phoneAlt,
  ornament,
  reversed = false,
}: FeatureRowProps) {
  const card = (
    <div className="relative flex-1 min-w-0">
      <div
        className="relative overflow-hidden rounded-[2.5rem] border border-accent-peach px-10 py-14 lg:px-14"
        style={{
          backgroundImage:
            "linear-gradient(143deg, rgba(254,255,239,0.3) 5%, rgba(255,241,228,0.3) 11%, rgba(255,239,232,0.3) 21%, rgba(250,249,247,0.3) 51%)",
        }}
      >
        {/* Card ornament */}
        <img
          src={ornament}
          alt=""
          className={`absolute top-0 w-40 opacity-80 pointer-events-none ${
            reversed ? "end-0" : "start-0"
          }`}
        />

        <div className="relative z-10 max-w-md">
          <h3 className="text-3xl font-semibold text-dark tracking-tight leading-relaxed">
            {title}
          </h3>
          <p className="mt-3 text-lg leading-relaxed text-warm-brown">
            {description}
          </p>
        </div>
      </div>
    </div>
  );

  const phone = (
    <div className="relative flex-shrink-0 w-64 lg:w-72 self-center">
      {/* Background circle */}
      <img
        src="/images/why-choose-us/phone-bg-circle.png"
        alt=""
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
      />
      {/* Phone mockup */}
      <img
        src={phoneImage}
        alt={phoneAlt}
        className="relative z-10 mx-auto w-44 lg:w-48 -my-6"
      />
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-10">
      {reversed ? (
        <>
          {phone}
          {card}
        </>
      ) : (
        <>
          {card}
          {phone}
        </>
      )}
    </div>
  );
}

export default async function WhyChooseUs() {
  const t = await getTranslations("WhyChooseUs");

  const features = [
    {
      titleKey: "smartCompass.title" as const,
      descKey: "smartCompass.description" as const,
      altKey: "smartCompassAlt" as const,
      phoneImage: "/images/why-choose-us/iphone-compass.png",
      ornament: "/images/why-choose-us/card-ornament-left.svg",
      reversed: false,
    },
    {
      titleKey: "hajjGuide.title" as const,
      descKey: "hajjGuide.description" as const,
      altKey: "hajjGuideAlt" as const,
      phoneImage: "/images/why-choose-us/iphone-hajj-guide.png",
      ornament: "/images/why-choose-us/card-ornament-right.svg",
      reversed: true,
    },
    {
      titleKey: "tripManagement.title" as const,
      descKey: "tripManagement.description" as const,
      altKey: "tripManagementAlt" as const,
      phoneImage: "/images/why-choose-us/iphone-trip-management.png",
      ornament: "/images/why-choose-us/card-ornament-left.svg",
      reversed: false,
    },
    {
      titleKey: "services.title" as const,
      descKey: "services.description" as const,
      altKey: "servicesAlt" as const,
      phoneImage: "/images/why-choose-us/iphone-services.png",
      ornament: "/images/why-choose-us/card-ornament-right.svg",
      reversed: true,
    },
  ];

  return (
    <section className="relative py-20 overflow-hidden">
      {/* Section background ornament */}
      <img
        src="/images/why-choose-us/section-bg-ornament.svg"
        alt=""
        className="absolute top-0 end-0 w-80 lg:w-[26rem] opacity-60 pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-24">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-semibold text-primary leading-snug">
            {t("heading")}
          </h2>
          <p className="mt-3 text-2xl text-accent-brown leading-tight">
            {t("subtitle")}
          </p>
        </div>

        {/* Feature rows */}
        <div className="flex flex-col gap-12 lg:gap-16">
          {features.map((feature) => (
            <FeatureRow
              key={feature.titleKey}
              title={t(feature.titleKey)}
              description={t(feature.descKey)}
              phoneImage={feature.phoneImage}
              phoneAlt={t(feature.altKey)}
              ornament={feature.ornament}
              reversed={feature.reversed}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
