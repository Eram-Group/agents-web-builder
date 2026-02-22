import { getTranslations } from "next-intl/server";

export default async function PartnersCta() {
  const t = await getTranslations("PartnersCta");

  const contactItems = [
    {
      icon: "/images/partners-cta/phone-icon.svg",
      label: t("phoneLabel"),
      value: t("phoneValue"),
    },
    {
      icon: "/images/partners-cta/email-icon.svg",
      label: t("emailLabel"),
      value: t("emailValue"),
    },
    {
      icon: "/images/partners-cta/whatsapp-icon.svg",
      label: t("whatsappLabel"),
      value: t("whatsappValue"),
    },
  ];

  const quickLinks = [t("link1"), t("link2"), t("link3"), t("link4")];

  return (
    <section className="relative w-full">
      {/* Background */}
      <img
        src="/images/partners-cta/partners-cta-bg.png"
        alt=""
        className="absolute inset-0 size-full object-cover"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex max-w-7xl items-end px-6 lg:px-24">
        {/* Content area */}
        <div className="flex flex-1 flex-col items-end gap-8 py-16 lg:py-20">
          {/* Top row: Logo + Quick Links + Contact Info */}
          <div className="flex w-full flex-col-reverse items-start gap-8 sm:flex-row sm:items-start sm:justify-end sm:gap-12 lg:gap-16">
            {/* Contact Info */}
            <div className="flex flex-col gap-7">
              {contactItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="flex flex-col text-end">
                    <span className="text-sm font-medium text-primary">
                      {item.label}
                    </span>
                    <span className="text-lg text-dark" dir="ltr">
                      {item.value}
                    </span>
                  </div>
                  <img
                    src={item.icon}
                    alt=""
                    className="size-5 shrink-0"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>

            {/* Quick Links */}
            <div className="flex flex-col gap-4 text-end">
              <h3 className="text-lg font-medium text-primary">
                {t("quickLinks")}
              </h3>
              <ul className="flex flex-col gap-2">
                {quickLinks.map((link, idx) => (
                  <li key={idx} className="text-base text-dark">
                    {link}
                  </li>
                ))}
              </ul>
            </div>

            {/* Logo */}
            <img
              src="/images/shared/logo.svg"
              alt={t("logoAlt")}
              className="size-16 shrink-0"
            />
          </div>

          {/* Store Badges */}
          <div className="flex gap-4">
            <img
              src="/images/shared/app-store-badge.svg"
              alt={t("appStoreAlt")}
              className="h-14 w-auto"
            />
            <img
              src="/images/shared/google-play-badge.svg"
              alt={t("googlePlayAlt")}
              className="h-14 w-auto"
            />
          </div>
        </div>

        {/* Phone mockups - overlap the top edge of the section */}
        <div className="hidden shrink-0 md:block">
          <img
            src="/images/partners-cta/partners-cta-phones.png"
            alt={t("phoneMockupAlt")}
            className="-mt-4 mb-0 h-auto w-[440px] object-contain"
          />
        </div>
      </div>
    </section>
  );
}
