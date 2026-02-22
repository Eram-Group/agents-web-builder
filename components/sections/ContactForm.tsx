"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

const MAX_CHARS = 100;

export default function ContactForm() {
  const t = useTranslations("ContactForm");
  const [message, setMessage] = useState("");

  return (
    <section className="relative border-[1.69px] border-solid border-accent-peach overflow-hidden bg-[linear-gradient(146deg,rgba(254,255,239,0.3)_5%,rgba(255,241,228,0.3)_11%,rgba(255,239,232,0.3)_21%,rgba(250,249,247,0.3)_51%)]">
      {/* Corner decorative pattern */}
      <img
        src="/images/contact-form/contact-form-corner-pattern.svg"
        alt=""
        className="absolute top-0 start-0 w-[295px] h-[295px] pointer-events-none [transform:rotate(-90deg)_scaleY(-1)]"
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-24 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          {/* Form column */}
          <div className="w-full lg:w-1/2 flex flex-col gap-10">
            {/* Header */}
            <div className="flex flex-col gap-2">
              <h2 className="text-primary text-[28px] font-semibold leading-[1.4]">
                {t("heading")}
              </h2>
              <p className="text-accent-brown text-lg leading-[1.2]">
                {t("subtitle")}
              </p>
            </div>

            {/* Form fields */}
            <div className="flex flex-col gap-4">
              {/* Name field */}
              <div className="flex flex-col gap-1">
                <label className="text-sm text-gray-500 tracking-tight">
                  {t("nameLabel")}
                </label>
                <input
                  type="text"
                  placeholder={t("namePlaceholder")}
                  className="w-full rounded-full border border-gray-200 px-4 py-3 text-base text-dark outline-none placeholder:text-gray-300 focus:border-primary transition-colors"
                />
              </div>

              {/* Email field */}
              <div className="flex flex-col gap-1">
                <label className="text-sm text-gray-500 tracking-tight">
                  {t("emailLabel")}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  placeholder={t("emailPlaceholder")}
                  className="w-full rounded-full border border-gray-200 px-4 py-3 text-base text-dark outline-none placeholder:text-gray-300 focus:border-primary transition-colors"
                />
              </div>

              {/* Message textarea */}
              <div className="flex flex-col gap-1">
                <textarea
                  placeholder={t("messagePlaceholder")}
                  maxLength={MAX_CHARS}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 p-4 text-base text-dark outline-none placeholder:text-gray-300 focus:border-primary transition-colors resize-none h-[138px]"
                />
                <span className="text-sm text-gray-500 tracking-tight text-end">
                  {t("charCount", { count: message.length })}
                </span>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="button"
              className="self-start inline-flex items-center gap-2.5 rounded-full bg-[linear-gradient(254deg,rgb(19,116,57)_2%,rgb(102,149,63)_96%)] py-1 ps-6 pe-1 text-white font-medium text-base leading-[1.4] cursor-pointer hover:opacity-90 transition-opacity"
            >
              <span>{t("submitButton")}</span>
              <span className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20">
                <img
                  src="/images/contact-form/arrow-icon.svg"
                  alt=""
                  className="w-3.5 h-3.5 rotate-90 rtl:-scale-x-100"
                />
              </span>
            </button>
          </div>

          {/* Image column */}
          <div className="w-full lg:w-1/2">
            <div className="relative rounded-[30px] overflow-hidden aspect-[591/720]">
              <img
                src="/images/contact-form/contact-form-hero.png"
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
              {/* Text overlay */}
              <div className="absolute bottom-0 inset-x-0 p-8 pb-10 bg-gradient-to-t from-black/60 to-transparent">
                <div className="flex flex-col gap-2 text-white">
                  <h3 className="text-4xl lg:text-[48px] font-semibold leading-[1.4]">
                    {t("imageHeading")}
                  </h3>
                  <p className="text-lg lg:text-2xl leading-[1.6]">
                    {t("imageSubtitle")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
