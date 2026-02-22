import { getTranslations } from "next-intl/server";

const features = [
  { key: "insurance", icon: "/images/key-features/icon-insurance.svg" },
  { key: "guidance", icon: "/images/key-features/icon-guidance.svg" },
  { key: "accommodation", icon: "/images/key-features/icon-accommodation.svg" },
  { key: "flights", icon: "/images/key-features/icon-flights.svg" },
  { key: "support", icon: "/images/key-features/icon-support.svg" },
  { key: "packages", icon: "/images/key-features/icon-packages.svg" },
  { key: "scheduling", icon: "/images/key-features/icon-scheduling.svg" },
  { key: "tours", icon: "/images/key-features/icon-tours.svg" },
] as const;

export default async function KeyFeatures() {
  const t = await getTranslations("KeyFeatures");

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-24">
        <div className="mb-12 flex flex-col items-center gap-7 text-center">
          <h2 className="text-5xl font-semibold leading-snug text-primary">
            {t("heading")}
          </h2>
          <p className="text-xl text-accent-brown">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ key, icon }) => (
            <div
              key={key}
              className="relative isolate flex flex-col items-start gap-1.5 overflow-clip rounded-[34px] border border-gray-200 bg-white p-5"
            >
              {/* Icon pill */}
              <div className="z-10 flex h-12 items-end justify-center rounded-2xl border border-white bg-gradient-to-b from-[#fef4f0] from-[9%] to-[#fdf1ec] to-[78%] px-3.5 py-2.5">
                <img
                  src={icon}
                  alt=""
                  className="size-6"
                />
              </div>

              {/* Title */}
              <h3 className="z-10 w-full text-xl font-medium leading-7 tracking-tight text-primary">
                {t(`features.${key}.title`)}
              </h3>

              {/* Description */}
              <p className="z-10 w-full text-base leading-6 tracking-tight text-slate">
                {t(`features.${key}.description`)}
              </p>

              {/* Background pattern */}
              <img
                src="/images/key-features/card-bg-pattern.png"
                alt=""
                className="absolute inset-0 z-0 size-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
