"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { getPreferredLanguage, onPreferredLanguageChange } from "@/lib/i18n/client-language";

type Lang = "en" | "ar";

type LocalizedText = {
  en: string;
  ar: string;
};

type SupportCard = {
  title: LocalizedText;
  eyebrow: LocalizedText;
  description: LocalizedText;
};

const pageText = {
  badge: {
    en: "Family Care Platform",
    ar: "منصة الرعاية الأسرية",
  },
  heading: {
    en: "Support for every stage of life.",
    ar: "دعم لكل مرحلة من مراحل الحياة.",
  },
  intro: {
    en: "A simple, caring platform that helps families monitor and support both babies and elders. Track daily needs, stay organized, and connect with practical guidance in one place.",
    ar: "منصة بسيطة وداعمة تساعد العائلات على متابعة ورعاية الأطفال وكبار السن. تابع الاحتياجات اليومية، وابق منظماً، واحصل على إرشادات عملية في مكان واحد.",
  },
  communityCta: {
    en: "Explore Community",
    ar: "استكشف المجتمع",
  },
  shopCta: {
    en: "Browse Shop",
    ar: "تصفح المتجر",
  },
  sideTitle: {
    en: "Everything you need to care for your loved ones",
    ar: "كل ما تحتاجه لرعاية من تحب",
  },
  sideSubtitle: {
    en: "Support, guidance, and monitoring for every stage of life.",
    ar: "دعم وإرشاد ومتابعة لكل مرحلة من مراحل الحياة.",
  },
  statSupport: {
    en: "Support",
    ar: "دعم",
  },
  statPaths: {
    en: "Care Paths",
    ar: "مسارات رعاية",
  },
  statApp: {
    en: "Unified App",
    ar: "تطبيق موحد",
  },
} as const;

const supportCards: readonly SupportCard[] = [
  {
    title: {
      en: "Parenting Tips",
      ar: "نصائح التربية",
    },
    eyebrow: {
      en: "Guides",
      ar: "أدلة",
    },
    description: {
      en: "Explore expert tips, daily advice, and practical step-by-step guides for every growth stage.",
      ar: "اكتشف نصائح الخبراء والإرشادات اليومية وأدلة عملية خطوة بخطوة لكل مرحلة نمو.",
    },
  },
  {
    title: {
      en: "Parent & Baby Support Hub",
      ar: "مركز دعم الوالدين والطفل",
    },
    eyebrow: {
      en: "Community",
      ar: "مجتمع",
    },
    description: {
      en: "Connect with other parents, share experiences, and get support for daily baby care decisions.",
      ar: "تواصل مع أولياء الأمور الآخرين، وشارك الخبرات، واحصل على دعم لقرارات رعاية الطفل اليومية.",
    },
  },
  {
    title: {
      en: "Elder Care Support Circle",
      ar: "دائرة دعم رعاية المسنين",
    },
    eyebrow: {
      en: "Care",
      ar: "رعاية",
    },
    description: {
      en: "Join caregivers, exchange tips, and build consistent support for elder daily needs.",
      ar: "انضم إلى مقدمي الرعاية، وتبادل النصائح، وابنِ دعماً مستمراً لاحتياجات كبار السن اليومية.",
    },
  },
];

function getText(text: LocalizedText, lang: Lang) {
  return text[lang];
}

export default function HomeLandingPage() {
  const [lang, setLang] = useState<Lang>(() => getPreferredLanguage());

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLang(nextLang);
    });
  }, []);

  const isArabic = lang === "ar";

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="pb-10 pt-8">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-flex items-center rounded-full border border-[#a7cbe0] bg-white/50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#35517d]">
              {getText(pageText.badge, lang)}
            </p>
            <h1 className="mt-4 text-3xl font-extrabold italic tracking-tight text-[#2a4479] sm:text-4xl lg:text-[2.8rem]">
              {getText(pageText.heading, lang)}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#2e4a78] sm:text-lg">{getText(pageText.intro, lang)}</p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/community"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#f2a5b8] px-4 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
              >
                {getText(pageText.communityCta, lang)}
              </Link>
              <Link
                href="/shop"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#9fc4db] bg-white/60 px-4 text-sm font-semibold text-[#2e4a78] transition hover:bg-white"
              >
                {getText(pageText.shopCta, lang)}
              </Link>
            </div>
          </div>

          <aside className="rounded-3xl bg-gradient-to-r from-[#f3bfd2] to-[#c6bee8] p-5 shadow-[0_25px_60px_-40px_rgba(25,49,90,0.45)] sm:p-6">
            <h2 className="text-2xl font-extrabold italic tracking-tight text-[#2a4479] sm:text-3xl">
              {getText(pageText.sideTitle, lang)}
            </h2>
            <p className="mt-2 text-sm font-semibold italic text-[#354f78] sm:text-base">{getText(pageText.sideSubtitle, lang)}</p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white/45 px-3 py-2 text-center">
                <p className="text-lg font-extrabold text-[#2c4878]">24/7</p>
                <p className="text-[11px] font-semibold text-[#3c5987]">{getText(pageText.statSupport, lang)}</p>
              </div>
              <div className="rounded-xl bg-white/45 px-3 py-2 text-center">
                <p className="text-lg font-extrabold text-[#2c4878]">2</p>
                <p className="text-[11px] font-semibold text-[#3c5987]">{getText(pageText.statPaths, lang)}</p>
              </div>
              <div className="rounded-xl bg-white/45 px-3 py-2 text-center">
                <p className="text-lg font-extrabold text-[#2c4878]">1</p>
                <p className="text-[11px] font-semibold text-[#3c5987]">{getText(pageText.statApp, lang)}</p>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {supportCards.map((card) => (
            <article
              key={card.title.en}
              className="rounded-3xl border border-[#c8d8e7] bg-[#dbe3ec] px-5 py-5 shadow-[0_20px_40px_-34px_rgba(20,48,94,0.45)]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5d7398]">{getText(card.eyebrow, lang)}</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-[#274277] sm:text-2xl">{getText(card.title, lang)}</h3>
              <p className="mt-2 text-sm leading-6 text-[#2f4b7f] sm:text-base">{getText(card.description, lang)}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
