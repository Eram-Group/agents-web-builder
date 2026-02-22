import { getTranslations } from "next-intl/server";

export default async function HowItWorks() {
  const t = await getTranslations("HowItWorks");

  const startSteps = [
    { titleKey: "step1Title", descKey: "step1Desc" },
    { titleKey: "step2Title", descKey: "step2Desc" },
    { titleKey: "step3Title", descKey: "step3Desc" },
  ] as const;

  const endSteps = [
    { titleKey: "step4Title", descKey: "step4Desc" },
    { titleKey: "step5Title", descKey: "step5Desc" },
    { titleKey: "step6Title", descKey: "step6Desc" },
  ] as const;

  return (
    <section className="relative w-full overflow-hidden py-16 lg:py-20">
      {/* Background */}
      <img
        src="/images/how-it-works/how-it-works-bg.png"
        alt=""
        className="absolute inset-0 size-full object-cover"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-24">
        {/* Heading */}
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-semibold text-golden lg:text-5xl">
            {t("heading")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-200 lg:text-xl">
            {t("subtitle")}
          </p>
        </div>

        {/* Steps + Phone Layout */}
        <div className="flex flex-col items-center gap-12 lg:flex-row lg:items-center lg:justify-between">
          {/* Start side steps (1-3): right in RTL, left in LTR */}
          <div className="flex w-full flex-col gap-12 lg:w-[300px] xl:w-[350px]">
            {startSteps.map((step, i) => (
              <div
                key={i}
                className="border-b border-white/20 pb-8"
              >
                <h3 className="text-2xl font-semibold text-white lg:text-[28px] lg:leading-snug">
                  {t(step.titleKey)}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-white/80">
                  {t(step.descKey)}
                </p>
              </div>
            ))}
          </div>

          {/* Phone Mockup */}
          <div className="shrink-0">
            <img
              src="/images/how-it-works/how-it-works-phone.png"
              alt={t("phoneAlt")}
              className="h-auto w-64 lg:w-72 xl:w-80"
            />
          </div>

          {/* End side steps (4-6): left in RTL, right in LTR */}
          <div className="flex w-full flex-col gap-12 lg:w-[300px] xl:w-[350px]">
            {endSteps.map((step, i) => (
              <div
                key={i}
                className="border-b border-white/20 pb-8"
              >
                <h3 className="text-2xl font-semibold text-white lg:text-[28px] lg:leading-snug">
                  {t(step.titleKey)}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-white/80">
                  {t(step.descKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
