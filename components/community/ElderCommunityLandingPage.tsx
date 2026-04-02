"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactElement, SVGProps } from "react";

import { getPreferredLanguage, onPreferredLanguageChange } from "@/lib/i18n/client-language";
import { elderCommunityTopics, type ElderCommunityTopicSlug } from "@/lib/community/elder-topics";

type Lang = "en" | "ar";

type LocalizedText = {
  en: string;
  ar: string;
};

type ElderCardTheme = {
  iconBg: string;
  iconText: string;
  Icon: (props: SVGProps<SVGSVGElement>) => ReactElement;
};

const pageText = {
  heading: {
    en: "Elder's Community",
    ar: "مجتمع كبار السن",
  },
  subtitle: {
    en: "Connect with caregivers and seniors around wellness, safety, and quality-of-life support.",
    ar: "تواصل مع مقدمي الرعاية وكبار السن حول العافية والسلامة ودعم جودة الحياة.",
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
  ElderCommunityTopicSlug,
  {
    title: LocalizedText;
    subtitle: LocalizedText;
    teaser: LocalizedText;
  }
> = {
  "senior-health-basics": {
    title: {
      en: "Senior Health Basics",
      ar: "أساسيات صحة المسنين",
    },
    subtitle: {
      en: "Essential healthy-aging guidance",
      ar: "إرشادات أساسية للشيخوخة الصحية",
    },
    teaser: {
      en: "Understand common senior health priorities and prevention basics.",
      ar: "تعرّف على أولويات صحة المسنين وأساسيات الوقاية.",
    },
  },
  "mobility-safety": {
    title: {
      en: "Mobility Safety",
      ar: "سلامة الحركة",
    },
    subtitle: {
      en: "Fall prevention and safe movement",
      ar: "الوقاية من السقوط والحركة الآمنة",
    },
    teaser: {
      en: "Learn safer movement habits and home safety improvements.",
      ar: "تعلّم عادات حركة أكثر أماناً وتحسينات سلامة المنزل.",
    },
  },
  "nutrition-and-diet": {
    title: {
      en: "Nutrition and Diet",
      ar: "التغذية والنظام الغذائي",
    },
    subtitle: {
      en: "Meal planning for senior wellness",
      ar: "تخطيط الوجبات لعافية كبار السن",
    },
    teaser: {
      en: "Build balanced meal routines tailored for seniors.",
      ar: "أنشئ روتين وجبات متوازنة ومناسبة لكبار السن.",
    },
  },
  doctors: {
    title: {
      en: "Doctors",
      ar: "الأطباء",
    },
    subtitle: {
      en: "Connect with senior-care specialists",
      ar: "تواصل مع أخصائيي رعاية المسنين",
    },
    teaser: {
      en: "Ask geriatric-focused professionals for trusted guidance.",
      ar: "اطرح أسئلتك على مختصين برعاية المسنين للحصول على إرشاد موثوق.",
    },
  },
  "ai-assistant": {
    title: {
      en: "AI Assistant",
      ar: "المساعد الذكي",
    },
    subtitle: {
      en: "Instant elder-care support",
      ar: "دعم فوري لرعاية المسنين",
    },
    teaser: {
      en: "Get quick answers for daily elder-care questions.",
      ar: "احصل على إجابات سريعة لأسئلة رعاية المسنين اليومية.",
    },
  },
};

const elderCardThemes: Record<ElderCommunityTopicSlug, ElderCardTheme> = {
  "senior-health-basics": {
    iconBg: "bg-[#4299e1]",
    iconText: "text-white",
    Icon: HealthIcon,
  },
  "mobility-safety": {
    iconBg: "bg-[#38b2ac]",
    iconText: "text-white",
    Icon: MobilityIcon,
  },
  "nutrition-and-diet": {
    iconBg: "bg-[#48bb78]",
    iconText: "text-white",
    Icon: NutritionIcon,
  },
  doctors: {
    iconBg: "bg-[#3182ce]",
    iconText: "text-white",
    Icon: DoctorIcon,
  },
  "ai-assistant": {
    iconBg: "bg-[#4153ad]",
    iconText: "text-white",
    Icon: RobotIcon,
  },
};

function getText(text: LocalizedText, lang: Lang) {
  return text[lang];
}

export default function ElderCommunityLandingPage() {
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
        {elderCommunityTopics.map((topic) => {
          const copy = localizedTopicCopy[topic.slug];

          return (
            <ElderTopicCard
              key={topic.slug}
              href={topic.slug === "doctors" ? "/community/elder/doctors" : `/community/elder/${topic.slug}`}
              title={lang === "ar" ? copy.title.ar : copy.title.en}
              subtitle={lang === "ar" ? copy.subtitle.ar : copy.subtitle.en}
              teaser={lang === "ar" ? copy.teaser.ar : copy.teaser.en}
              openLabel={getText(pageText.openTopic, lang)}
              theme={elderCardThemes[topic.slug]}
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

function ElderTopicCard({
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
  theme: ElderCardTheme;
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
          <h2 className="text-2xl font-semibold text-[#2d3748]">{title}</h2>
          <p className="mt-1 text-lg text-[#4a5568]">{subtitle}</p>
        </div>
      </div>

      <p className="mt-4 text-lg leading-8 text-[#718096]">{teaser}</p>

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

function HealthIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 21s-7-4.4-9.3-8.2C.9 9.8 2.4 6 6.1 6c2.2 0 3.2 1.2 3.9 2.3.7-1.1 1.7-2.3 3.9-2.3 3.7 0 5.2 3.8 3.4 6.8C19 16.6 12 21 12 21Zm-3-8h2l1-2.2 1.3 3 1-1.8H16" />
    </svg>
  );
}

function MobilityIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm-3 4h2.2l2.3 2.5-1.5 1.3-1.4-1.6-.4 3.1 2.6 2.7-1.5 1.4-2.8-3a2 2 0 0 1-.5-1.6l.4-3L9 11.6 7.3 14 5.7 13l2.4-3.7A2.5 2.5 0 0 1 11 8Zm6.5 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
    </svg>
  );
}

function NutritionIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M15.7 3.1c-1 .1-2.2.8-2.8 1.7-.5.7-.9 1.7-.7 2.6 1 .1 2.1-.5 2.7-1.3.6-.8 1-1.8.8-3ZM18.8 12.4c0-2-1.6-3-2.5-3.5-.7-.4-1.6-.6-2.4-.6-1.1 0-2 .3-2.7.3-.8 0-1.6-.3-2.7-.3-1 0-2 .3-2.8 1-.8.7-1.5 2-1.5 3.6 0 1.5.6 3.1 1.3 4.4.8 1.4 1.9 3 3.3 3 .8 0 1.2-.2 2-.2.8 0 1.3.2 2 .2 1.4 0 2.4-1.4 3.2-2.8.5-.9.8-1.8 1-2.5-1.3-.5-2.2-1.9-2.2-3.6Z" />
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
