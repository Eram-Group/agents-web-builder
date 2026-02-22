import { getTranslations } from "next-intl/server";

export default async function HeroSection() {
  const t = await getTranslations("HeroSection");

  const navLinks = [
    { key: "home", href: "#" },
    { key: "features", href: "#features" },
    { key: "services", href: "#services" },
    { key: "download", href: "#download" },
  ] as const;

  return (
    <section className="relative w-full overflow-hidden">
      {/* Background */}
      <img
        src="/images/hero/hero-bg.png"
        alt=""
        className="absolute inset-0 size-full object-cover"
        aria-hidden="true"
      />

      <div className="relative z-10">
        {/* Header */}
        <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-24">
          {/* Logo — end side (right in RTL) */}
          <img
            src="/images/shared/logo.svg"
            alt={t("logoAlt")}
            className="h-16 w-auto"
          />

          {/* Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.key}
                href={link.href}
                className={`text-base font-medium transition-colors ${
                  link.key === "features"
                    ? "rounded-full bg-gradient-to-b from-lime via-teal to-dark-green px-5 py-2.5 text-white"
                    : "text-nav-brown hover:text-primary"
                }`}
              >
                {t(`nav.${link.key}`)}
              </a>
            ))}
          </nav>

          {/* Language Selector — start side (left in RTL) */}
          <button
            type="button"
            className="flex items-center gap-1 rounded-full bg-gradient-to-b from-[#ffefda] to-[#ffe8d1] px-1 py-1 pe-2 shadow-sm"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-lime via-teal to-dark-green text-sm text-white">
              {t("language")}
            </span>
            <img
              src="/images/hero/arrow-down-icon.svg"
              alt=""
              className="size-5"
              aria-hidden="true"
            />
          </button>
        </header>

        {/* Hero Content */}
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 px-6 pb-20 pt-10 lg:flex-row lg:items-start lg:gap-16 lg:px-24">
          {/* Text Content — start side (right in RTL, left in LTR) */}
          <div className="flex w-full flex-col items-center gap-7 text-center lg:w-[55%] lg:items-start lg:pt-16 lg:text-start">
            <h1 className="text-4xl font-semibold text-primary lg:text-5xl">
              {t("heading")}
            </h1>
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-accent-brown lg:text-lg">
                {t("subtitle")}
              </p>
              <p className="text-xl font-medium text-accent-brown lg:text-2xl">
                {t("description")}
              </p>
            </div>

            {/* Store Badges */}
            <div className="flex items-center gap-4">
              <a href="#" aria-label={t("googlePlayAlt")}>
                <img
                  src="/images/shared/google-play-badge.svg"
                  alt={t("googlePlayAlt")}
                  className="h-14 w-auto"
                />
              </a>
              <a href="#" aria-label={t("appStoreAlt")}>
                <img
                  src="/images/shared/app-store-badge.svg"
                  alt={t("appStoreAlt")}
                  className="h-14 w-auto"
                />
              </a>
            </div>
          </div>

          {/* Phone Mockup — end side (left in RTL, right in LTR) */}
          <div className="flex w-full shrink-0 justify-center lg:w-[45%]">
            <img
              src="/images/hero/hero-phone-mockup.png"
              alt={t("phoneMockupAlt")}
              className="h-auto w-full max-w-md lg:max-w-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
