"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactElement, SVGProps } from "react";

import { getPreferredLanguage, onPreferredLanguageChange } from "@/lib/i18n/client-language";
import { babyCommunityTopics, type BabyCommunityTopicSlug } from "@/lib/community/baby-topics";

type Lang = "en" | "ar";

type LocalizedText = {
  en: string;
  ar: string;
};

type BabyCardTheme = {
  iconBg: string;
  iconText: string;
  Icon: (props: SVGProps<SVGSVGElement>) => ReactElement;
};

const pageText = {
  heading: {
    en: "Parent's Community",
    ar: "مجتمع الوالدين",
  },
  subtitle: {
    en: "Find answers to common parenting questions",
    ar: "اعثر على إجابات لأكثر أسئلة التربية شيوعاً",
  },
  back: {
    en: "Back to Communities",
    ar: "العودة إلى المجتمعات",
  },
  openTopic: {
    en: "Open Topic",
    ar: "فتح الموضوع",
  },
} as const;

const localizedTopicCopy: Record<
  BabyCommunityTopicSlug,
  {
    title: LocalizedText;
    subtitle: LocalizedText;
    teaser: LocalizedText;
  }
> = {
  doctors: {
    title: {
      en: "Doctors",
      ar: "الأطباء",
    },
    subtitle: {
      en: "Ask pediatricians and child-care experts",
      ar: "اسأل أطباء الأطفال وخبراء رعاية الطفل",
    },
    teaser: {
      en: "Get trusted guidance for symptoms, growth milestones, and checkups.",
      ar: "احصل على إرشادات موثوقة حول الأعراض ومراحل النمو والفحوصات.",
    },
  },
  "ai-assistant": {
    title: {
      en: "AI Assistant",
      ar: "المساعد الذكي",
    },
    subtitle: {
      en: "Instant parenting support any time",
      ar: "دعم فوري للتربية في أي وقت",
    },
    teaser: {
      en: "Ask quick daily-care questions and get clear, actionable next steps.",
      ar: "اطرح أسئلة الرعاية اليومية واحصل على خطوات واضحة وعملية.",
    },
  },
  "newborn-care": {
    title: {
      en: "Newborn Care Basics",
      ar: "أساسيات رعاية حديثي الولادة",
    },
    subtitle: {
      en: "Essential information for new parents",
      ar: "معلومات أساسية للوالدين الجدد",
    },
    teaser: {
      en: "Learn daily newborn care routines and safety basics.",
      ar: "تعرّف على روتين الرعاية اليومي وأساسيات السلامة لحديثي الولادة.",
    },
  },
  "feeding-your-baby": {
    title: {
      en: "Feeding Your Newborn",
      ar: "تغذية طفلك حديث الولادة",
    },
    subtitle: {
      en: "Breastfeeding, formula, and beyond",
      ar: "الرضاعة الطبيعية والحليب الصناعي وأكثر",
    },
    teaser: {
      en: "Learn about feeding your newborn and tracking intake.",
      ar: "تعلّم أساسيات تغذية طفلك وكيفية متابعة الرضعات.",
    },
  },
  "sleep-patterns": {
    title: {
      en: "Sleep Patterns & Solutions",
      ar: "أنماط النوم والحلول",
    },
    subtitle: {
      en: "Helping your baby sleep better",
      ar: "مساعدة طفلك على نوم أفضل",
    },
    teaser: {
      en: "Learn healthy sleep patterns and bedtime support techniques.",
      ar: "تعرف على أنماط النوم الصحية وتقنيات دعم النوم.",
    },
  },
  "parenting-tips": {
    title: {
      en: "Parenting Tips",
      ar: "نصائح التربية",
    },
    subtitle: {
      en: "Daily routines and family support",
      ar: "روتين يومي ودعم أسري",
    },
    teaser: {
      en: "Practical advice for parenting, communication, and routine planning.",
      ar: "نصائح عملية للتربية والتواصل وتنظيم الروتين اليومي.",
    },
  },
};

const babyCardThemes: Record<BabyCommunityTopicSlug, BabyCardTheme> = {
  doctors: {
    iconBg: "bg-[#4299e1]",
    iconText: "text-white",
    Icon: DoctorIcon,
  },
  "ai-assistant": {
    iconBg: "bg-[#3286af]",
    iconText: "text-white",
    Icon: RobotIcon,
  },
  "newborn-care": {
    iconBg: "bg-[#ff9fa8]",
    iconText: "text-white",
    Icon: BabyIcon,
  },
  "feeding-your-baby": {
    iconBg: "bg-[#ed8936]",
    iconText: "text-white",
    Icon: SpoonIcon,
  },
  "sleep-patterns": {
    iconBg: "bg-[#4153ad]",
    iconText: "text-white",
    Icon: BedIcon,
  },
  "parenting-tips": {
    iconBg: "bg-[#38b2ac]",
    iconText: "text-white",
    Icon: BulbIcon,
  },
};

function getText(text: LocalizedText, lang: Lang) {
  return text[lang];
}

export default function BabyCommunityLandingPage() {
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
        <h1 className="text-4xl font-semibold text-[#3a4e77]">{getText(pageText.heading, lang)}</h1>
        <p className="mx-auto mt-3 max-w-3xl text-xl text-[#718096]">{getText(pageText.subtitle, lang)}</p>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {babyCommunityTopics.map((topic) => {
          const copy = localizedTopicCopy[topic.slug];
          return (
            <BabyTopicCard
              key={topic.slug}
              href={topic.slug === "parenting-tips" ? "/learn" : `/community/baby/${topic.slug}`}
              title={lang === "ar" ? copy.title.ar : copy.title.en}
              subtitle={lang === "ar" ? copy.subtitle.ar : copy.subtitle.en}
              teaser={lang === "ar" ? copy.teaser.ar : copy.teaser.en}
              openLabel={getText(pageText.openTopic, lang)}
              theme={babyCardThemes[topic.slug]}
              isArabic={isArabic}
            />
          );
        })}
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/community"
          className="inline-flex h-10 items-center justify-center rounded-full border-2 border-[#3a4e77] bg-transparent px-5 text-sm font-medium text-[#3a4e77] transition hover:bg-[#3a4e77] hover:text-white"
        >
          {getText(pageText.back, lang)}
        </Link>
      </div>
    </main>
  );
}

function BabyTopicCard({
  href,
  title,
  subtitle,
  teaser,
  openLabel,
  theme,
  isArabic,
}: {
  href: string;
  title: string;
  subtitle: string;
  teaser: string;
  openLabel: string;
  theme: BabyCardTheme;
  isArabic: boolean;
}) {
  const Icon = theme.Icon;

  return (
    <Link
      href={href}
      className="group rounded-2xl bg-white p-6 shadow-[0_8px_25px_rgba(0,0,0,0.1)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_15px_30px_rgba(0,0,0,0.15)]"
    >
      <div className="flex items-start gap-4">
        <div
          className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${theme.iconBg} ${theme.iconText}`}
        >
          <Icon className="h-6 w-6" />
        </div>

        <div>
          <h3 className="text-2xl font-semibold text-[#2d3748]">{title}</h3>
          <p className="mt-1 text-lg text-[#4a5568]">{subtitle}</p>
        </div>
      </div>

      <p className="mt-4 text-lg text-[#718096]">{teaser}</p>

      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#3286af]">
        {openLabel}
        <ArrowRightTiny className={`h-4 w-4 transition ${isArabic ? "-scale-x-100 group-hover:-translate-x-1" : "group-hover:translate-x-1"}`} />
      </div>
    </Link>
  );
}

function ArrowRightTiny(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h13m-5-5 5 5-5 5" />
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

function RobotIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M11 2h2v2h3a3 3 0 0 1 3 3v8a4 4 0 0 1-4 4h-1v3h-2v-3h-2v3H8v-3H7a4 4 0 0 1-4-4V7a3 3 0 0 1 3-3h3V2Zm-4 7v3h10V9H7Zm2 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
    </svg>
  );
}

function BabyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a2.7 2.7 0 1 1 0 5.4A2.7 2.7 0 0 1 12 2Zm-4 8.6 2.8 2.2-1.3 3a1.2 1.2 0 1 0 2.2.9l.9-2.1.9 2.1a1.2 1.2 0 1 0 2.2-.9l-1.3-3 2.8-2.2a1.2 1.2 0 1 0-1.5-1.9l-2.4 1.9h-2.8l-2.4-1.9a1.2 1.2 0 1 0-1.5 1.9Z" />
    </svg>
  );
}

function SpoonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7.5 2a3.5 3.5 0 0 1 0 7H7V22H5V9h-.5a3.5 3.5 0 1 1 3-5.6A3.5 3.5 0 0 1 7.5 2Zm8 0h2v11.5a4.5 4.5 0 1 1-2 0V2Z" />
    </svg>
  );
}

function BedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M3 4h2v7h14a3 3 0 0 1 3 3v6h-2v-2H5v2H3V4Zm4 6h4a2 2 0 1 0 0-4H7v4Z" />
    </svg>
  );
}

function BulbIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a7 7 0 0 1 4.9 12l-.9.9V17a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-2.1l-.9-.9A7 7 0 0 1 12 2Zm-3 17h6v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1Z" />
    </svg>
  );
}
