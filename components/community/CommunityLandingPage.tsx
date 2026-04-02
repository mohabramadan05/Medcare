"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactElement, SVGProps } from "react";

import { getPreferredLanguage, onPreferredLanguageChange } from "@/lib/i18n/client-language";

type Lang = "en" | "ar";

type LocalizedText = {
  en: string;
  ar: string;
};

type CommunityCard = {
  title: LocalizedText;
  description: LocalizedText;
  href: string;
  buttonLabel: LocalizedText;
  borderClass: string;
  buttonClass: string;
  iconWrapClass: string;
  iconColorClass: string;
  cardBackgroundClass: string;
  featureIconClass: string;
  chips: {
    en: readonly string[];
    ar: readonly string[];
  };
  Icon: (props: SVGProps<SVGSVGElement>) => ReactElement;
};

const pageText = {
  heading: {
    en: "Welcome to NESTA Community",
    ar: "مرحباً بك في مجتمع NESTA",
  },
  subtitle: {
    en: "Connect, learn, and grow with families and seniors just like yours.",
    ar: "تواصل وتعلّم وتطوّر مع العائلات وكبار السن مثلك تماماً.",
  },
} as const;

const communityCards: readonly CommunityCard[] = [
  {
    title: {
      en: "Parent's Community",
      ar: "مجتمع الوالدين",
    },
    description: {
      en: "Connect with other parents, share experiences, and get expert advice on parenting, child development, and family wellness.",
      ar: "تواصل مع أولياء الأمور الآخرين، وشارك الخبرات، واحصل على نصائح موثوقة حول التربية ونمو الطفل وصحة الأسرة.",
    },
    href: "/community/baby",
    buttonLabel: {
      en: "Join Parent's Community",
      ar: "انضم إلى مجتمع الوالدين",
    },
    borderClass: "border-[#ffb3c6]",
    buttonClass: "bg-[#ff9fa8] hover:bg-[#ff7a86]",
    iconWrapClass: "bg-[#ffe5ec]",
    iconColorClass: "text-[#ff7a9e]",
    cardBackgroundClass: "bg-gradient-to-br from-white to-[#fff5f7]",
    featureIconClass: "text-[#ff7a9e]",
    Icon: BabyIcon,
    chips: {
      en: ["Parent Forum", "Pediatricians", "Parenting Guides"],
      ar: ["منتدى الوالدين", "أطباء الأطفال", "أدلة التربية"],
    },
  },
  {
    title: {
      en: "Elder's Community",
      ar: "مجتمع كبار السن",
    },
    description: {
      en: "Connect with seniors and caregivers, share experiences, and get expert advice on senior health, wellness, and quality of life.",
      ar: "تواصل مع كبار السن ومقدمي الرعاية، وشارك الخبرات، واحصل على إرشادات حول صحة المسنين والعافية وجودة الحياة.",
    },
    href: "/community/elder",
    buttonLabel: {
      en: "Join Elder's Community",
      ar: "انضم إلى مجتمع كبار السن",
    },
    borderClass: "border-[#90cdf4]",
    buttonClass: "bg-[#4299e1] hover:bg-[#3182ce]",
    iconWrapClass: "bg-[#e6f3ff]",
    iconColorClass: "text-[#4299e1]",
    cardBackgroundClass: "bg-gradient-to-br from-white to-[#f0f9ff]",
    featureIconClass: "text-[#4299e1]",
    Icon: ElderIcon,
    chips: {
      en: ["Senior Forum", "Geriatricians", "Senior Wellness"],
      ar: ["منتدى المسنين", "أطباء الشيخوخة", "عافية المسنين"],
    },
  },
];

function getText(text: LocalizedText, lang: Lang) {
  return text[lang];
}

export default function CommunityLandingPage() {
  const [lang, setLang] = useState<Lang>(() => getPreferredLanguage());

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLang(nextLang);
    });
  }, []);

  const isArabic = lang === "ar";

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="mx-auto w-full max-w-[1200px] px-5 pb-14 pt-10">
      <section className="text-center">
        <h1 className="text-3xl font-semibold text-[#3a4e77] sm:text-4xl">{getText(pageText.heading, lang)}</h1>
        <p className="mx-auto mt-3 max-w-3xl text-base text-[#718096] sm:text-xl">{getText(pageText.subtitle, lang)}</p>
      </section>

      <section className="mt-10 flex flex-wrap justify-center gap-8">
        {communityCards.map((card) => (
          <article
            key={card.href}
            className={`w-full max-w-[400px] cursor-pointer rounded-3xl border-2 p-8 text-center shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.12)] ${card.borderClass} ${card.cardBackgroundClass}`}
          >
            <div
              className={`mx-auto mb-5 flex h-[120px] w-[120px] items-center justify-center rounded-full ${card.iconWrapClass} ${card.iconColorClass}`}
              aria-hidden="true"
            >
              <card.Icon className="h-14 w-14" />
            </div>

            <h2 className="text-4xl font-semibold text-[#2d3748]">{getText(card.title, lang)}</h2>
            <p className="mt-3 px-2 text-base leading-7 text-[#4a5568]">{getText(card.description, lang)}</p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {(lang === "ar" ? card.chips.ar : card.chips.en).map((chip, index) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f7fafc] px-4 py-2 text-sm text-[#2d3748]"
                >
                  <FeatureIcon index={index} className={`h-4 w-4 ${card.featureIconClass}`} />
                  {chip}
                </span>
              ))}
            </div>

            <Link
              href={card.href}
              className={`mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold text-white transition hover:scale-105 ${card.buttonClass}`}
            >
              <ArrowRightIcon className={`h-4 w-4 ${isArabic ? "-scale-x-100" : ""}`} />
              {getText(card.buttonLabel, lang)}
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}

function FeatureIcon({
  index,
  className,
}: {
  index: number;
  className?: string;
}) {
  if (index === 1) {
    return <DoctorIcon className={className} />;
  }
  if (index === 2) {
    return <BookIcon className={className} />;
  }
  return <ChatIcon className={className} />;
}

function BabyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a2.7 2.7 0 1 1 0 5.4A2.7 2.7 0 0 1 12 2Zm-4 8.6 2.8 2.2-1.3 3a1.2 1.2 0 1 0 2.2.9l.9-2.1.9 2.1a1.2 1.2 0 1 0 2.2-.9l-1.3-3 2.8-2.2a1.2 1.2 0 1 0-1.5-1.9l-2.4 1.9h-2.8l-2.4-1.9a1.2 1.2 0 1 0-1.5 1.9Z" />
      <path d="M4 20.2a1.2 1.2 0 0 0 1.7 0l2.2-2.2-1.8-1.8-2.2 2.3a1.2 1.2 0 0 0 0 1.7Zm16.1 0a1.2 1.2 0 0 1-1.7 0L16.2 18l1.8-1.8 2.2 2.3c.5.5.5 1.2-.1 1.7Z" />
    </svg>
  );
}

function ElderIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" />
      <path d="M4.2 19.8c0-3.6 3.4-5.6 7.8-5.6s7.8 2 7.8 5.6V22H4.2v-2.2Z" />
    </svg>
  );
}

function ChatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4 4h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H9l-4.7 3.8V17H4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm2 5h8v2H6V9Zm0 3.5h6v2H6v-2Z" />
    </svg>
  );
}

function DoctorIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM4.5 18c0-3.2 3-5 7.5-5s7.5 1.8 7.5 5V21h-15v-3Zm3.5.2h2v-2h2v2h2v2h-2v2h-2v-2h-2v-2Z" />
    </svg>
  );
}

function BookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M5 3h12a3 3 0 0 1 3 3v13.5a1 1 0 0 1-1.5.9A5.8 5.8 0 0 0 15.7 20H6a3 3 0 0 1-3-3V6a3 3 0 0 1 2-2.8Zm1 3v11h9.7a7.8 7.8 0 0 1 2.3.3V6H6Zm2 2h6v2H8V8Zm0 4h6v2H8v-2Z" />
    </svg>
  );
}

function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-5-5 5 5-5 5" />
    </svg>
  );
}
