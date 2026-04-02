"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SVGProps } from "react";

import { getPreferredLanguage, onPreferredLanguageChange } from "@/lib/i18n/client-language";

type Lang = "en" | "ar";

type LocalizedText = {
  en: string;
  ar: string;
};

type FAQQuestion = {
  id: number;
  question: LocalizedText;
  answer: LocalizedText;
};

type CategoryIconName =
  | "heartbeat"
  | "stethoscope"
  | "pills"
  | "apple"
  | "shield"
  | "brain";

type FAQCategory = {
  key: string;
  icon: CategoryIconName;
  title: LocalizedText;
  questions: FAQQuestion[];
};

const PAGE_TEXT = {
  title: {
    en: "Senior Health Basics",
    ar: "أساسيات صحة المسنين",
  },
  subtitle: {
    en: "Understanding common health issues and maintaining wellness in older adults",
    ar: "فهم المشكلات الصحية الشائعة والحفاظ على العافية لدى كبار السن",
  },
  next: {
    en: "Next: Mobility & Safety",
    ar: "التالي: الحركة والسلامة",
  },
} as const;

const FAQ_CATEGORIES: readonly FAQCategory[] = [
  {
    key: "general-health-aging",
    icon: "heartbeat",
    title: {
      en: "General Health & Aging",
      ar: "الصحة العامة والشيخوخة",
    },
    questions: [
      {
        id: 1,
        question: {
          en: "What are the most common health issues that affect seniors?",
          ar: "ما هي المشكلات الصحية الأكثر شيوعاً التي تؤثر على المسنين؟",
        },
        answer: {
          en: "High blood pressure, diabetes, arthritis, heart disease, vision/hearing loss, and memory problems.",
          ar: "ارتفاع ضغط الدم، السكري، التهاب المفاصل، أمراض القلب، فقدان البصر/السمع، ومشاكل الذاكرة.",
        },
      },
      {
        id: 2,
        question: {
          en: "How does aging naturally affect the body?",
          ar: "كيف تؤثر الشيخوخة الطبيعية على الجسم؟",
        },
        answer: {
          en: "Muscle strength decreases, bones weaken, metabolism slows, and senses like vision and hearing may decline.",
          ar: "تقل قوة العضلات، تضعف العظام، يبطئ الأيض، وقد تتراجع الحواس مثل البصر والسمع.",
        },
      },
      {
        id: 3,
        question: {
          en: "What lifestyle habits support healthy aging?",
          ar: "ما هي عادات نمط الحياة التي تدعم الشيخوخة الصحية؟",
        },
        answer: {
          en: "Regular exercise, healthy diet, good sleep, staying social, and managing stress.",
          ar: "التمارين المنتظمة، نظام غذائي صحي، نوم جيد، التواصل الاجتماعي، وإدارة التوتر.",
        },
      },
      {
        id: 4,
        question: {
          en: "How much physical activity is recommended for older adults?",
          ar: "ما مقدار النشاط البدني الموصى به لكبار السن؟",
        },
        answer: {
          en: "At least 150 minutes of light or moderate exercise per week.",
          ar: "١٥٠ دقيقة على الأقل من التمارين الخفيفة أو المعتدلة أسبوعياً.",
        },
      },
      {
        id: 5,
        question: {
          en: "What are early signs of age-related health problems?",
          ar: "ما هي العلامات المبكرة للمشكلات الصحية المرتبطة بالعمر؟",
        },
        answer: {
          en: "Fatigue, memory issues, joint stiffness, balance problems, or sudden weight change.",
          ar: "الإرهاق، مشاكل الذاكرة، تيبس المفاصل، اضطرابات التوازن، أو تغير الوزن المفاجئ.",
        },
      },
      {
        id: 6,
        question: {
          en: "How does nutrition change with age?",
          ar: "كيف يتغير النظام الغذائي مع التقدم في العمر؟",
        },
        answer: {
          en: "Seniors need more calcium, vitamin D, fiber, and hydration, while requiring fewer calories.",
          ar: "المسنون يحتاجون كالسيوم، فيتامين د، أليافاً، وترطيباً أكثر، مع حاجة أقل للسعرات الحرارية.",
        },
      },
    ],
  },
  {
    key: "chronic-conditions",
    icon: "stethoscope",
    title: {
      en: "Chronic Conditions",
      ar: "الأمراض المزمنة",
    },
    questions: [
      {
        id: 7,
        question: {
          en: "What causes high blood pressure in seniors?",
          ar: "ما أسباب ارتفاع ضغط الدم لدى المسنين؟",
        },
        answer: {
          en: "Stiffening blood vessels, unhealthy diet, stress, and lack of exercise.",
          ar: "تصلب الأوعية الدموية، نظام غذائي غير صحي، التوتر، وقلة التمارين.",
        },
      },
      {
        id: 8,
        question: {
          en: "What are common symptoms of diabetes in older adults?",
          ar: "ما هي أعراض السكري الشائعة لدى كبار السن؟",
        },
        answer: {
          en: "Frequent urination, thirst, tiredness, blurred vision, and slow-healing wounds.",
          ar: "كثرة التبول، العطش، الإرهاق، تشوش الرؤية، وبطء التئام الجروح.",
        },
      },
      {
        id: 9,
        question: {
          en: "How can seniors prevent or manage heart disease?",
          ar: "كيف يمكن للمسنين الوقاية من أمراض القلب أو إدارتها؟",
        },
        answer: {
          en: "Exercising, eating low-fat foods, not smoking, and taking prescribed medications.",
          ar: "ممارسة الرياضة، تناول أطعمة قليلة الدهون، عدم التدخين، وتناول الأدوية الموصوفة.",
        },
      },
      {
        id: 10,
        question: {
          en: "What are the risk factors for stroke in older individuals?",
          ar: "ما عوامل خطر الإصابة بالسكتة الدماغية لدى كبار السن؟",
        },
        answer: {
          en: "High blood pressure, diabetes, smoking, cholesterol, and lack of activity.",
          ar: "ارتفاع الضغط، السكري، التدخين، الكوليسترول، وقلة النشاط.",
        },
      },
      {
        id: 11,
        question: {
          en: "What is osteoporosis, and how can it be prevented?",
          ar: "ما هي هشاشة العظام وكيف يمكن الوقاية منها؟",
        },
        answer: {
          en: "A condition where bones become weak; prevented by calcium, vitamin D, and weight-bearing exercise.",
          ar: "حالة تصبح فيها العظام ضعيفة؛ الوقاية تكون بالكالسيوم، فيتامين د، وتمارين حمل الأثقال.",
        },
      },
      {
        id: 12,
        question: {
          en: "How can arthritis pain be reduced or managed?",
          ar: "كيف يمكن تخفيف أو إدارة آلام التهاب المفاصل؟",
        },
        answer: {
          en: "Gentle exercise, warm compresses, weight control, and proper medication.",
          ar: "التمارين اللطيفة، الكمادات الدافئة، التحكم بالوزن، والأدوية المناسبة.",
        },
      },
      {
        id: 13,
        question: {
          en: "What are early signs of dementia or Alzheimer's disease?",
          ar: "ما هي العلامات المبكرة للخرف أو مرض الزهايمر؟",
        },
        answer: {
          en: "Memory loss, confusion, repeating questions, mood changes, and trouble doing daily tasks.",
          ar: "فقدان الذاكرة، الارتباك، تكرار الأسئلة، تقلبات المزاج، وصعوبة أداء المهام اليومية.",
        },
      },
    ],
  },
  {
    key: "medication-management",
    icon: "pills",
    title: {
      en: "Medication Management",
      ar: "إدارة الأدوية",
    },
    questions: [
      {
        id: 14,
        question: {
          en: "How should seniors organize and manage their medications?",
          ar: "كيف ينبغي للمسنين تنظيم وإدارة أدويتهم؟",
        },
        answer: {
          en: "Using a pillbox, setting reminders, and keeping a written list.",
          ar: "استخدام علبة حبوب، ضبط تذكيرات، والاحتفاظ بقائمة مكتوبة.",
        },
      },
      {
        id: 15,
        question: {
          en: "What are the dangers of mixing multiple medications?",
          ar: "ما مخاطر خلط أدوية متعددة؟",
        },
        answer: {
          en: "Harmful drug interactions, dizziness, confusion, or side effects.",
          ar: "تفاعلات دوائية ضارة، دوخة، ارتباك، أو آثار جانبية.",
        },
      },
      {
        id: 16,
        question: {
          en: "Why is it important for seniors to have regular medication reviews?",
          ar: "لماذا من المهم أن يراجع المسنون أدويتهم بانتظام؟",
        },
        answer: {
          en: "To remove unnecessary drugs and reduce risks of side effects.",
          ar: "لإزالة الأدوية غير الضرورية وتقليل مخاطر الآثار الجانبية.",
        },
      },
      {
        id: 17,
        question: {
          en: "How can seniors remember to take their medicines on time?",
          ar: "كيف يتذكر المسنون تناول أدويتهم في الوقت المحدد؟",
        },
        answer: {
          en: "Setting alarms, using mobile apps, or taking medicine with routine daily activities.",
          ar: "ضبط منبهات، استخدام تطبيقات الهاتف، أو تناول الدواء مع الأنشطة اليومية المعتادة.",
        },
      },
      {
        id: 18,
        question: {
          en: "What should seniors do if they experience side effects?",
          ar: "ماذا يفعل المسنون إذا عانوا من آثار جانبية؟",
        },
        answer: {
          en: "Contact a doctor immediately and avoid stopping medication suddenly unless advised.",
          ar: "الاتصال بالطبيب فوراً وتجنب إيقاف الدواء فجأة إلا بناءً على نصيحة.",
        },
      },
    ],
  },
  {
    key: "nutrition-diet",
    icon: "apple",
    title: {
      en: "Nutrition & Diet",
      ar: "التغذية والنظام الغذائي",
    },
    questions: [
      {
        id: 19,
        question: {
          en: "What nutrients are essential for seniors?",
          ar: "ما العناصر الغذائية الأساسية للمسنين؟",
        },
        answer: {
          en: "Calcium, vitamin D, B12, fiber, healthy proteins, and omega-3 fats.",
          ar: "الكالسيوم، فيتامين د، ب١٢، الألياف، البروتينات الصحية، وأوميغا ٣.",
        },
      },
      {
        id: 20,
        question: {
          en: "How much water should older adults drink daily?",
          ar: "كمية الماء التي يجب أن يشربها كبار السن يومياً؟",
        },
        answer: {
          en: "About 6-8 cups, unless a doctor says otherwise.",
          ar: "حوالي ٦-٨ أكواب، ما لم يوصِ الطبيب بغير ذلك.",
        },
      },
      {
        id: 21,
        question: {
          en: "Which foods help support bone and joint health?",
          ar: "ما الأطعمة التي تدعم صحة العظام والمفاصل؟",
        },
        answer: {
          en: "Dairy products, leafy greens, fish, nuts, and fortified foods.",
          ar: "منتجات الألبان، الخضروات الورقية، الأسماك، المكسرات، والأطعمة المدعمة.",
        },
      },
      {
        id: 22,
        question: {
          en: "What diet is best for heart health in seniors?",
          ar: "ما النظام الغذائي الأفضل لصحة القلب لدى المسنين؟",
        },
        answer: {
          en: "A diet rich in fruits, vegetables, whole grains, lean proteins, and low salt.",
          ar: "نظام غني بالفواكه، الخضروات، الحبوب الكاملة، البروتينات الخالية من الدهون، وقليل الملح.",
        },
      },
    ],
  },
  {
    key: "preventive-care",
    icon: "shield",
    title: {
      en: "Preventive Care",
      ar: "الرعاية الوقائية",
    },
    questions: [
      {
        id: 23,
        question: {
          en: "What health screenings should seniors get regularly?",
          ar: "ما الفحوصات الصحية التي يجب أن يجريها المسنون بانتظام؟",
        },
        answer: {
          en: "Blood pressure, blood sugar, cholesterol, bone density, vision, and hearing.",
          ar: "ضغط الدم، سكر الدم، الكوليسترول، كثافة العظام، البصر، والسمع.",
        },
      },
      {
        id: 24,
        question: {
          en: "Why are annual checkups important for older adults?",
          ar: "لماذا الفحوصات السنوية مهمة لكبار السن؟",
        },
        answer: {
          en: "They detect early health problems before they become serious.",
          ar: "تكتشف المشكلات الصحية مبكراً قبل أن تصبح خطيرة.",
        },
      },
      {
        id: 25,
        question: {
          en: "What vaccines are recommended for seniors?",
          ar: "ما اللقاحات الموصى بها للمسنين؟",
        },
        answer: {
          en: "Flu, pneumonia, shingles, and COVID-19 vaccines.",
          ar: "لقاحات الإنفلونزا، الالتهاب الرئوي، القوباء المنطقية، وكوفيد-١٩.",
        },
      },
      {
        id: 26,
        question: {
          en: "How can seniors prevent falls at home?",
          ar: "كيف يمكن للمسنين منع السقوط في المنزل؟",
        },
        answer: {
          en: "Removing clutter, using good lighting, installing grab bars, and wearing non-slip shoes.",
          ar: "إزالة الفوضى، استخدام إضاءة جيدة، تركيب قضبان إمساك، وارتداء أحذية غير قابلة للانزلاق.",
        },
      },
      {
        id: 27,
        question: {
          en: "What are safe exercise options for elderly people?",
          ar: "ما هي خيارات التمارين الآمنة لكبار السن؟",
        },
        answer: {
          en: "Walking, swimming, stretching, yoga, and light strength training.",
          ar: "المشي، السباحة، الإطالة، اليوجا، وتمارين القوة الخفيفة.",
        },
      },
      {
        id: 28,
        question: {
          en: "How can vision and hearing problems be detected early?",
          ar: "كيف يمكن اكتشاف مشاكل البصر والسمع مبكراً؟",
        },
        answer: {
          en: "By scheduling routine eye and ear exams every year.",
          ar: "من خلال جدولة فحوصات العين والأذن الروتينية كل عام.",
        },
      },
    ],
  },
  {
    key: "mental-emotional",
    icon: "brain",
    title: {
      en: "Mental & Emotional Well-Being",
      ar: "الصحة النفسية والعاطفية",
    },
    questions: [
      {
        id: 29,
        question: {
          en: "What are signs of depression or loneliness in seniors?",
          ar: "ما علامات الاكتئاب أو الوحدة لدى المسنين؟",
        },
        answer: {
          en: "Loss of interest, sadness, isolation, sleep changes, or appetite loss.",
          ar: "فقدان الاهتمام، الحزن، العزلة، تغيرات النوم، أو فقدان الشهية.",
        },
      },
      {
        id: 30,
        question: {
          en: "What activities help support mental sharpness and memory?",
          ar: "ما الأنشطة التي تدعم حدة الذهن والذاكرة؟",
        },
        answer: {
          en: "Reading, puzzles, social interaction, learning new skills, and regular exercise.",
          ar: "القراءة، الألغاز، التفاعل الاجتماعي، تعلم مهارات جديدة، والتمارين المنتظمة.",
        },
      },
    ],
  },
];

function getText(text: LocalizedText, lang: Lang) {
  return text[lang];
}

function toArabicDigits(value: number | string) {
  const map = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(value).replace(/\d/g, (digit) => map[Number(digit)] ?? digit);
}

function getQuestionLabel(id: number, lang: Lang) {
  return lang === "ar" ? `س${toArabicDigits(id)}` : `Q${id}`;
}

export default function ElderSeniorHealthFaq() {
  const [lang, setLang] = useState<Lang>(() => getPreferredLanguage());
  const [openQuestionId, setOpenQuestionId] = useState<number | null>(1);

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLang(nextLang);
    });
  }, []);

  const isArabic = lang === "ar";

  return (
    <main className="pb-12" dir={isArabic ? "rtl" : "ltr"}>
      <header className="border-y border-[#d4dde4] bg-[#e7ecef] px-5 py-8 text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <h1 className="text-[1.9rem] font-bold tracking-tight text-[#2d3748] sm:text-[2.7rem]">
          {getText(PAGE_TEXT.title, lang)}
        </h1>
        <p className="mx-auto mt-2.5 max-w-3xl text-[0.98rem] leading-6 text-[#64748d] sm:text-[1.2rem] sm:leading-8">
          {getText(PAGE_TEXT.subtitle, lang)}
        </p>
      </header>

      <div className="mx-auto w-full max-w-[1200px] px-5 pt-10">
        <section className="mx-auto max-w-[920px] space-y-8">
          {FAQ_CATEGORIES.map((category) => (
            <article key={category.key}>
              <div className={`mb-4 flex items-center gap-2.5 ${isArabic ? "flex-row-reverse" : ""}`}>
                <CategoryIcon icon={category.icon} className="h-6 w-6 text-[#3286af] sm:h-7 sm:w-7" />
                <h2 className="text-[1.55rem] font-semibold text-[#3286af] sm:text-[1.9rem]">
                  {getText(category.title, lang)}
                </h2>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#dbe3ea] bg-[#f8f8f8] shadow-[0_5px_15px_rgba(0,0,0,0.08)]">
                {category.questions.map((question) => {
                  const isOpen = openQuestionId === question.id;

                  return (
                    <div key={question.id} className="border-b border-[#d4dde5] px-4 py-4 last:border-b-0 sm:px-5 sm:py-5">
                      <button
                        type="button"
                        onClick={() => setOpenQuestionId((prev) => (prev === question.id ? null : question.id))}
                        className={`w-full ${isArabic ? "text-right" : "text-left"}`}
                        aria-expanded={isOpen}
                      >
                        <span className={`flex items-start gap-4 ${isArabic ? "flex-row-reverse" : ""}`}>
                          <span className="mt-1 inline-flex h-7 min-w-10 shrink-0 items-center justify-center rounded-full bg-[#3286af] px-2.5 text-[0.76rem] font-semibold leading-none text-white sm:h-8 sm:min-w-11 sm:text-[0.82rem]">
                            {getQuestionLabel(question.id, lang)}
                          </span>
                          <span className="flex-1 text-[1.02rem] font-semibold leading-7 text-[#1f3658] sm:text-[1.2rem] sm:leading-[2rem]">
                            {getText(question.question, lang)}
                          </span>
                        </span>
                      </button>

                      {isOpen ? (
                        <p
                          className={`mt-3 rounded-xl bg-[#dfe3e8] px-4 py-2.5 text-[0.92rem] leading-6 text-[#233e63] sm:px-5 sm:py-3 sm:text-[1.02rem] sm:leading-7 ${
                            isArabic ? "border-r-4 border-[#3286af]" : "border-l-4 border-[#3286af]"
                          }`}
                        >
                          {getText(question.answer, lang)}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </section>

        <div className="mx-auto mt-12 flex max-w-[920px] items-center justify-between gap-3 border-t border-[#d9e5f1] pt-8">
          <span />
          <Link
            href="/community/elder/mobility-safety"
            className="inline-flex items-center gap-2 rounded-full bg-[#7bb2c1] px-6 py-3 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#ff9fa8]"
          >
            {getText(PAGE_TEXT.next, lang)}
            <ArrowRightIcon className={`h-4 w-4 ${isArabic ? "-scale-x-100" : ""}`} />
          </Link>
        </div>
      </div>
    </main>
  );
}

function CategoryIcon({
  icon,
  className,
}: {
  icon: CategoryIconName;
  className?: string;
}) {
  if (icon === "heartbeat") return <HeartbeatIcon className={className} />;
  if (icon === "stethoscope") return <StethoscopeIcon className={className} />;
  if (icon === "pills") return <PillsIcon className={className} />;
  if (icon === "apple") return <AppleIcon className={className} />;
  if (icon === "shield") return <ShieldIcon className={className} />;
  return <BrainIcon className={className} />;
}

function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
    </svg>
  );
}

function HeartbeatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 21s-7-4.4-9.3-8.2C.9 9.8 2.4 6 6.1 6c2.2 0 3.2 1.2 3.9 2.3.7-1.1 1.7-2.3 3.9-2.3 3.7 0 5.2 3.8 3.4 6.8C19 16.6 12 21 12 21Zm-3-8h2l1-2.2 1.3 3 1-1.8H16" />
    </svg>
  );
}

function StethoscopeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M6 3h2v4a2 2 0 0 0 4 0V3h2v4a4 4 0 0 1-8 0V3Zm11 1a2 2 0 0 1 2 2v3a4 4 0 0 1-3.2 3.9V15a3 3 0 1 0 6 0h2a5 5 0 1 1-10 0v-2.1A4 4 0 0 1 11 9V8h2v1a2 2 0 0 0 4 0V6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

function PillsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4.9 4.9a4.5 4.5 0 0 1 6.4 0l7.8 7.8a4.5 4.5 0 0 1-6.4 6.4l-7.8-7.8a4.5 4.5 0 0 1 0-6.4Zm1.4 1.4a2.5 2.5 0 0 0 0 3.6l2.2 2.2 3.6-3.6-2.2-2.2a2.5 2.5 0 0 0-3.6 0Zm10.8 10.8a2.5 2.5 0 0 0 0-3.6l-2.2-2.2-3.6 3.6 2.2 2.2a2.5 2.5 0 0 0 3.6 0Z" />
    </svg>
  );
}

function AppleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M15.7 3.1c-1 .1-2.2.8-2.8 1.7-.5.7-.9 1.7-.7 2.6 1 .1 2.1-.5 2.7-1.3.6-.8 1-1.8.8-3ZM18.8 12.4c0-2-1.6-3-2.5-3.5-.7-.4-1.6-.6-2.4-.6-1.1 0-2 .3-2.7.3-.8 0-1.6-.3-2.7-.3-1 0-2 .3-2.8 1-.8.7-1.5 2-1.5 3.6 0 1.5.6 3.1 1.3 4.4.8 1.4 1.9 3 3.3 3 .8 0 1.2-.2 2-.2.8 0 1.3.2 2 .2 1.4 0 2.4-1.4 3.2-2.8.5-.9.8-1.8 1-2.5-1.3-.5-2.2-1.9-2.2-3.6Z" />
    </svg>
  );
}

function ShieldIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2 4 5v6c0 5 3.4 9.8 8 11 4.6-1.2 8-6 8-11V5l-8-3Zm1 5v3h3v2h-3v3h-2v-3H8v-2h3V7h2Z" />
    </svg>
  );
}

function BrainIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M10 3a3.5 3.5 0 0 0-3.4 2.8A3.5 3.5 0 0 0 4 9.2v5.6a3.5 3.5 0 0 0 2.8 3.4A3.5 3.5 0 0 0 10 21h1v-8H9v-2h2V9H8V7h3V3h-1Zm4 0h-1v4h3v2h-3v2h2v2h-2v8h1a3.5 3.5 0 0 0 3.2-2.1 3.5 3.5 0 0 0 2.6-3.4V9.2a3.5 3.5 0 0 0-2.6-3.4A3.5 3.5 0 0 0 14 3Z" />
    </svg>
  );
}
