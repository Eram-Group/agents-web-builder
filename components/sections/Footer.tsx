import { getTranslations } from "next-intl/server";

export default async function Footer() {
  const t = await getTranslations("Footer");

  const socialLinks = [
    { href: "#", icon: "/images/footer/social-facebook.svg", alt: t("facebookAlt") },
    { href: "#", icon: "/images/footer/social-instagram.svg", alt: t("instagramAlt") },
    { href: "#", icon: "/images/footer/social-x.svg", alt: t("xAlt") },
  ];

  return (
    <footer className="w-full border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 lg:px-24">
        <div className="flex items-center gap-5">
          {socialLinks.map((link) => (
            <a key={link.alt} href={link.href} aria-label={link.alt}>
              <img src={link.icon} alt={link.alt} className="size-6" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-6 text-base text-dark">
          <a href="#" className="hover:underline">
            {t("privacyPolicy")}
          </a>
          <a href="#" className="hover:underline">
            {t("termsAndConditions")}
          </a>
        </div>

        <p className="text-base text-dark">
          {t("copyright", { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
