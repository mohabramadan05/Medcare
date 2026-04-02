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

type CategoryIconName = "walking" | "warning" | "home";

type FAQCategory = {
  key: string;
  icon: CategoryIconName;
  title: LocalizedText;
  questions: FAQQuestion[];
};

const PAGE_TEXT = {
  title: {
    en: "Mobility & Safety for Seniors",
    ar: "الحركة والسلامة للمسنين",
  },
  subtitle: {
    en: "Staying active, preventing falls, and creating safe home environments",
    ar: "البقاء نشطاً، منع السقوط، وتهيئة بيئة منزلية آمنة",
  },
  previous: {
    en: "Previous: Senior Health Basics",
    ar: "السابق: أساسيات صحة المسنين",
  },
  next: {
    en: "Next: Senior Nutrition",
    ar: "التالي: تغذية المسنين",
  },
} as const;

const FAQ_CATEGORIES: readonly FAQCategory[] = [
  {
    key: "mobility-staying-active",
    icon: "walking",
    title: {
      en: "Mobility & Staying Active",
      ar: "الحركة والنشاط البدني",
    },
    questions: [
      {
        id: 1,
        question: {
          en: "Why is mobility important for seniors?",
          ar: "لماذا تُعتبر الحركة مهمة للمسنين؟",
        },
        answer: {
          en: "It helps maintain independence, reduces chronic pain, improves balance, and prevents falls.",
          ar: "تُساعد في الحفاظ على الاستقلالية، وتُخفف الألم المزمن، وتحسن التوازن، وتمنع السقوط.",
        },
      },
      {
        id: 2,
        question: {
          en: "What exercises help improve strength in older adults?",
          ar: "ما هي التمارين التي تُحسّن القوة لدى كبار السن؟",
        },
        answer: {
          en: "Light strength training, resistance bands, chair exercises, and body-weight movements.",
          ar: "تمارين القوة الخفيفة، أحزمة المقاومة، تمارين الكرسي، وحركات تعتمد على وزن الجسم.",
        },
      },
      {
        id: 3,
        question: {
          en: "What is the best way for seniors to improve balance?",
          ar: "ما هي أفضل طريقة لتحسين التوازن للمسنين؟",
        },
        answer: {
          en: "Practicing standing on one foot, Tai Chi, and slow controlled movements.",
          ar: "الوقوف على قدم واحدة، رياضة التاي تشي، والحركات البطيئة المتحكم بها.",
        },
      },
      {
        id: 4,
        question: {
          en: "How often should seniors exercise per week?",
          ar: "كم مرة ينبغي للمسنين ممارسة الرياضة أسبوعياً؟",
        },
        answer: {
          en: "At least 3-5 times per week for 20-30 minutes.",
          ar: "من ٣ إلى ٥ مرات أسبوعياً، مدة ٢٠-٣٠ دقيقة.",
        },
      },
      {
        id: 5,
        question: {
          en: "What are signs of reduced mobility?",
          ar: "ما هي علامات تدني القدرة على الحركة؟",
        },
        answer: {
          en: "Difficulty walking, frequent tripping, slow movements, or needing support.",
          ar: "صعوبة المشي، التعثر المتكرر، الحركة البطيئة، أو الحاجة إلى دعم.",
        },
      },
      {
        id: 6,
        question: {
          en: "How can seniors stay active safely at home?",
          ar: "كيف يمكن للمسنين البقاء نشطين بأمان في المنزل؟",
        },
        answer: {
          en: "Clearing walking spaces, wearing proper shoes, and using stable chairs or support tools.",
          ar: "تخفيف العوائق في الممرات، ارتداء أحذية مناسبة، واستخدام كراسي ثابتة أو أدوات دعم.",
        },
      },
      {
        id: 7,
        question: {
          en: "What are low-impact exercises suitable for seniors?",
          ar: "ما هي التمارين منخفضة التأثير المناسبة للمسنين؟",
        },
        answer: {
          en: "Walking, swimming, stretching, and stationary cycling.",
          ar: "المشي، السباحة، تمارين الإطالة، وركوب الدراجة الثابتة.",
        },
      },
      {
        id: 8,
        question: {
          en: "Why is stretching important for older adults?",
          ar: "لماذا تُعتبر الإطالة مهمة لكبار السن؟",
        },
        answer: {
          en: "It increases flexibility, reduces stiffness, and improves posture.",
          ar: "تزيد المرونة، وتقلل التيبس، وتحسن وضعية الجسم.",
        },
      },
      {
        id: 9,
        question: {
          en: "When should seniors stop exercising and rest?",
          ar: "متى يجب على المسنين التوقف عن التمرين والراحة؟",
        },
        answer: {
          en: "If they feel pain, dizziness, chest discomfort, or severe fatigue.",
          ar: "إذا شعروا بألم، دوخة، انزعاج في الصدر، أو إرهاق شديد.",
        },
      },
      {
        id: 10,
        question: {
          en: "What mobility aids can help seniors move safely?",
          ar: "ما هي وسائل المساعدة على الحركة التي تُمكن المسنين من التحرك بأمان؟",
        },
        answer: {
          en: "Canes, walkers, rollators, wheelchairs, and grab bars.",
          ar: "العصا، المشايات، المشايات بعجلات، الكراسي المتحركة، وقضبان الإمساك.",
        },
      },
    ],
  },
  {
    key: "fall-prevention",
    icon: "warning",
    title: {
      en: "Fall Prevention",
      ar: "الوقاية من السقوط",
    },
    questions: [
      {
        id: 11,
        question: {
          en: "What are the most common causes of falls in seniors?",
          ar: "ما هي أكثر أسباب السقوط شيوعاً لدى المسنين؟",
        },
        answer: {
          en: "Poor balance, weak muscles, medication side effects, poor lighting, and clutter.",
          ar: "ضعف التوازن، ضعف العضلات، الآثار الجانبية للأدوية، ضعف الإضاءة، والفوضى.",
        },
      },
      {
        id: 12,
        question: {
          en: "How can seniors reduce fall risk in the bathroom?",
          ar: "كيف يمكن للمسنين تقليل خطر السقوط في الحمّام؟",
        },
        answer: {
          en: "Installing grab bars, using non-slip mats, and having a raised toilet seat.",
          ar: "تركيب قضبان إمساك، استخدام حصائر غير قابلة للانزلاق، ورفع مقعد المرحاض.",
        },
      },
      {
        id: 13,
        question: {
          en: "What type of shoes should seniors wear to prevent falls?",
          ar: "ما نوع الأحذية التي ينبغي للمسنين ارتدائها لمنع السقوط؟",
        },
        answer: {
          en: "Closed-toe, flat, non-slip shoes with good support.",
          ar: "أحذية مغلقة من الأمام، مسطحة، غير قابلة للانزلاق وذات دعم جيد.",
        },
      },
      {
        id: 14,
        question: {
          en: "Why is proper lighting important for fall prevention?",
          ar: "لماذا الإضاءة الجيدة مهمة لمنع السقوط؟",
        },
        answer: {
          en: "Good lighting helps seniors see obstacles clearly and navigate safely.",
          ar: "الإضاءة الجيدة تُساعد المسنين على رؤية العوائق بوضوح والتنقل بأمان.",
        },
      },
      {
        id: 15,
        question: {
          en: "What should seniors do if they trip often?",
          ar: "ماذا يفعل المسن إذا كان يتعثر كثيراً؟",
        },
        answer: {
          en: "Get a medical checkup to assess strength, balance, vision, or medication issues.",
          ar: "إجراء فحص طبي لتقييم القوة، التوازن، البصر، أو الآثار الدوائية.",
        },
      },
      {
        id: 16,
        question: {
          en: "How can medication cause falls?",
          ar: "كيف يمكن للأدوية أن تُسبب السقوط؟",
        },
        answer: {
          en: "Some medications cause dizziness, drowsiness, or low blood pressure.",
          ar: "بعض الأدوية تُسبب الدوخة، النعاس، أو هبوط الضغط.",
        },
      },
      {
        id: 17,
        question: {
          en: "What home areas need extra caution for fall risks?",
          ar: "ما هي مناطق المنزل التي تحتاج حذراً إضافياً من خطر السقوط؟",
        },
        answer: {
          en: "Stairs, bathrooms, hallways, and kitchen floors.",
          ar: "السلالم، الحمامات، الممرات، وأرضيات المطبخ.",
        },
      },
      {
        id: 18,
        question: {
          en: "How can seniors safely use stairs?",
          ar: "كيف يستخدم المسنون السلالم بأمان؟",
        },
        answer: {
          en: "Using handrails, good lighting, and avoiding carrying heavy items.",
          ar: "استخدام الدرابزين، إضاءة جيدة، وتجنب حمل أشياء ثقيلة.",
        },
      },
      {
        id: 19,
        question: {
          en: "What is the 3-second rule for standing up?",
          ar: "ما هي قاعدة الثواني الثلاث عند الوقوف؟",
        },
        answer: {
          en: "Pause for 3 seconds after standing to avoid dizziness or imbalance.",
          ar: "التوقف لثلاث ثوانٍ بعد الوقوف لتجنب الدوخة أو عدم الاتزان.",
        },
      },
      {
        id: 20,
        question: {
          en: "How can caregivers help reduce fall risks?",
          ar: "كيف يُساعد مقدمو الرعاية في تقليل مخاطر السقوط؟",
        },
        answer: {
          en: "By keeping floors clear, checking rugs, and assisting with mobility exercises.",
          ar: "بإبقاء الأرضيات خالية، فحص السجاد، والمساعدة في تمارين الحركة.",
        },
      },
    ],
  },
  {
    key: "home-safety-modifications",
    icon: "home",
    title: {
      en: "Home Safety Modifications",
      ar: "تعديلات سلامة المنزل",
    },
    questions: [
      {
        id: 21,
        question: {
          en: "What home changes improve safety for seniors with limited mobility?",
          ar: "ما التغييرات المنزلية التي تحسن السلامة للمسنين محدودي الحركة؟",
        },
        answer: {
          en: "Installing handrails, grab bars, ramps, and widening walkways.",
          ar: "تركيب درابزين، قضبان إمساك، منحدرات، وتوسيع الممرات.",
        },
      },
      {
        id: 22,
        question: {
          en: "Why are non-slip rugs important?",
          ar: "لماذا السجاد غير القابل للانزلاق مهم؟",
        },
        answer: {
          en: "They prevent sliding accidents and tripping hazards.",
          ar: "تمنع حوادث الانزلاق ومخاطر التعثر.",
        },
      },
      {
        id: 23,
        question: {
          en: "How can seniors make their bedrooms safer?",
          ar: "كيف يجعل المسنون غرف نومهم أكثر أماناً؟",
        },
        answer: {
          en: "Keeping a lamp nearby, removing clutter, and using a firm mattress.",
          ar: "وضع مصباح قريب، إزالة الفوضى، واستخدام فراش ثابت.",
        },
      },
      {
        id: 24,
        question: {
          en: "What kitchen adjustments help prevent accidents?",
          ar: "ما تعديلات المطبخ التي تمنع الحوادث؟",
        },
        answer: {
          en: "Keeping frequently used items within reach and using non-slip mats.",
          ar: "حفظ الأدوات كثيرة الاستخدام في متناول اليد، واستخدام حصائر مانعة للانزلاق.",
        },
      },
      {
        id: 25,
        question: {
          en: "Why is emergency planning important for seniors?",
          ar: "لماذا التخطيط للطوارئ مهم للمسنين؟",
        },
        answer: {
          en: "Being prepared ensures quick help during falls, medical issues, or home hazards.",
          ar: "التأهب يضمن مساعدة سريعة أثناء السقوط، المشكلات الصحية، أو مخاطر المنزل.",
        },
      },
      {
        id: 26,
        question: {
          en: "How can seniors make their bathrooms safer?",
          ar: "كيف يجعل المسنون الحمامات أكثر أماناً؟",
        },
        answer: {
          en: "Using shower chairs, grab bars, and handheld shower heads.",
          ar: "استخدام كراسي الاستحمام، قضبان الإمساك، ورؤوس دش يدوية.",
        },
      },
      {
        id: 27,
        question: {
          en: "What devices help monitor safety at home?",
          ar: "ما الأجهزة التي تُساعد في مراقبة السلامة بالمنزل؟",
        },
        answer: {
          en: "Smart cameras, emergency call buttons, fall detection sensors, and alarms.",
          ar: "كاميرات ذكية، أزرار اتصال طوارئ، حساسات كشف السقوط، وأجهزة إنذار.",
        },
      },
      {
        id: 28,
        question: {
          en: "Why is removing clutter essential?",
          ar: "لماذا إزالة الفوضى ضروري؟",
        },
        answer: {
          en: "It creates wide, safe walking paths and reduces tripping risk.",
          ar: "يخلق ممرات مشي واسعة وآمنة ويقلل خطر التعثر.",
        },
      },
      {
        id: 29,
        question: {
          en: "How can seniors safely get in and out of bed?",
          ar: "كيف يستطيع المسنون النهوض من السرير والنوم بأمان؟",
        },
        answer: {
          en: "Using support rails, placing the bed at a proper height, and moving slowly.",
          ar: "استخدام قضبان دعم، ضبط ارتفاع السرير المناسب، والتحرك ببطء.",
        },
      },
      {
        id: 30,
        question: {
          en: "What should seniors do if they live alone and fall frequently?",
          ar: "ماذا يفعل المسنون إذا كانوا يعيشون بمفردهم ويسقطون باستمرار؟",
        },
        answer: {
          en: "Use monitoring devices, attend balance training, and get a medical evaluation.",
          ar: "استخدام أجهزة مراقبة، حضور تدريب توازن، وإجراء تقييم طبي.",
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

export default function ElderMobilitySafetyFaq() {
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

        <div className="mx-auto mt-12 flex max-w-[920px] flex-wrap items-center justify-between gap-3 border-t border-[#d9e5f1] pt-8">
          <Link
            href="/community/elder/senior-health-basics"
            className="inline-flex items-center gap-2 rounded-full bg-[#7bb2c1] px-6 py-3 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#ff9fa8]"
          >
            <ArrowLeftIcon className={`h-4 w-4 ${isArabic ? "-scale-x-100" : ""}`} />
            {getText(PAGE_TEXT.previous, lang)}
          </Link>

          <Link
            href="/community/elder/nutrition-and-diet"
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
  if (icon === "walking") return <WalkingIcon className={className} />;
  if (icon === "warning") return <WarningIcon className={className} />;
  return <HomeIcon className={className} />;
}

function ArrowLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7 7-7-7 7-7" />
    </svg>
  );
}

function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
    </svg>
  );
}

function WalkingIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm-3 4h2.2l2.3 2.5-1.5 1.3-1.4-1.6-.4 3.1 2.6 2.7-1.5 1.4-2.8-3a2 2 0 0 1-.5-1.6l.4-3L9 11.6 7.3 14 5.7 13l2.4-3.7A2.5 2.5 0 0 1 11 8Zm6.5 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
    </svg>
  );
}

function WarningIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2 1 21h22L12 2Zm1 15h-2v-2h2v2Zm0-4h-2V8h2v5Z" />
    </svg>
  );
}

function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 3 2 11h2v9h6v-6h4v6h6v-9h2L12 3Z" />
    </svg>
  );
}
