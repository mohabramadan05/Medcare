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

type CategoryIconName = "apple" | "utensils" | "heart" | "clipboard";

type FAQCategory = {
  key: string;
  icon: CategoryIconName;
  title: LocalizedText;
  questions: FAQQuestion[];
};

const PAGE_TEXT = {
  title: {
    en: "Nutrition & Diet for Seniors",
    ar: "التغذية والنظام الغذائي للمسنين",
  },
  subtitle: {
    en: "Healthy eating habits, essential nutrients, and special diets for older adults",
    ar: "عادات الأكل الصحي، العناصر الغذائية الأساسية، والحميات الخاصة لكبار السن",
  },
  previous: {
    en: "Previous: Mobility & Safety",
    ar: "السابق: الحركة والسلامة",
  },
} as const;

const FAQ_CATEGORIES: readonly FAQCategory[] = [
  {
    key: "general-nutrition-basics",
    icon: "apple",
    title: {
      en: "General Nutrition Basics",
      ar: "أساسيات التغذية العامة",
    },
    questions: [
      {
        id: 1,
        question: {
          en: "Why is good nutrition important for seniors?",
          ar: "لماذا التغذية الجيدة مهمة للمسنين؟",
        },
        answer: {
          en: "It supports immunity, energy, healthy aging, and prevents chronic diseases.",
          ar: "تدعم المناعة، الطاقة، الشيخوخة الصحية، وتمنع الأمراض المزمنة.",
        },
      },
      {
        id: 2,
        question: {
          en: "How do calorie needs change as people age?",
          ar: "كيف تتغير احتياجات السعرات الحرارية مع التقدم في العمر؟",
        },
        answer: {
          en: "Seniors usually need fewer calories but more nutrients due to slower metabolism.",
          ar: "عادةً ما يحتاج المسنون سعرات حرارية أقل ولكن مغذيات أكثر بسبب بطء الأيض.",
        },
      },
      {
        id: 3,
        question: {
          en: "What nutrients are most important for older adults?",
          ar: "ما هي العناصر الغذائية الأكثر أهمية لكبار السن؟",
        },
        answer: {
          en: "Calcium, vitamin D, B12, fiber, protein, and omega-3 fats.",
          ar: "الكالسيوم، فيتامين د، ب12، الألياف، البروتين، وأوميغا 3.",
        },
      },
      {
        id: 4,
        question: {
          en: "Why do seniors need more protein?",
          ar: "لماذا يحتاج المسنون إلى المزيد من البروتين؟",
        },
        answer: {
          en: "To maintain muscle mass, prevent weakness, and support recovery.",
          ar: "للحفاظ على الكتلة العضلية، منع الضعف، ودعم التعافي.",
        },
      },
      {
        id: 5,
        question: {
          en: "How much water should seniors drink daily?",
          ar: "كمية الماء التي يجب أن يشربها المسنون يوميًا؟",
        },
        answer: {
          en: "About 6-8 cups a day, unless advised differently by a doctor.",
          ar: "حوالي ٦-٨ أكواب يوميًا، ما لم يوصي الطبيب بخلاف ذلك.",
        },
      },
      {
        id: 6,
        question: {
          en: "Why do seniors often feel less thirsty?",
          ar: "لماذا يشعر المسنون بالعطش بشكل أقل؟",
        },
        answer: {
          en: "The sense of thirst decreases with age, leading to dehydration risks.",
          ar: "حاسة العطش تقل مع التقدم في العمر، مما يؤدي إلى مخاطر الجفاف.",
        },
      },
    ],
  },
  {
    key: "healthy-eating-habits",
    icon: "utensils",
    title: {
      en: "Healthy Eating Habits",
      ar: "عادات الأكل الصحي",
    },
    questions: [
      {
        id: 7,
        question: {
          en: "What foods help improve energy levels in seniors?",
          ar: "ما الأطعمة التي تحسن مستويات الطاقة لدى المسنين؟",
        },
        answer: {
          en: "Whole grains, fruits, vegetables, lean proteins, and nuts.",
          ar: "الحبوب الكاملة، الفواكه، الخضروات، البروتينات الخالية من الدهون، والمكسرات.",
        },
      },
      {
        id: 8,
        question: {
          en: "Why is fiber important for seniors?",
          ar: "لماذا الألياف مهمة للمسنين؟",
        },
        answer: {
          en: "It prevents constipation, supports digestion, and stabilizes blood sugar.",
          ar: "تمنع الإمساك، تدعم الهضم، وتثبت مستويات السكر.",
        },
      },
      {
        id: 9,
        question: {
          en: "What are examples of high-fiber foods?",
          ar: "أمثلة على الأطعمة الغنية بالألياف؟",
        },
        answer: {
          en: "Oats, beans, apples, brown rice, lentils, and vegetables.",
          ar: "الشوفان، الفاصوليا، التفاح، الأرز البني، العدس، والخضروات.",
        },
      },
      {
        id: 10,
        question: {
          en: "What are healthy snack options for seniors?",
          ar: "خيارات الوجبات الخفيفة الصحية للمسنين؟",
        },
        answer: {
          en: "Yogurt, fruit, nuts, whole-grain crackers, and vegetable sticks.",
          ar: "الزبادي، الفواكه، المكسرات، بسكويت الحبوب الكاملة، وأعواد الخضار.",
        },
      },
      {
        id: 11,
        question: {
          en: "Why should seniors limit salt intake?",
          ar: "لماذا يجب على المسنين الحد من الملح؟",
        },
        answer: {
          en: "To reduce the risk of high blood pressure and heart disease.",
          ar: "لتقليل خطر ارتفاع ضغط الدم وأمراض القلب.",
        },
      },
      {
        id: 12,
        question: {
          en: "What are healthier alternatives to salt?",
          ar: "بدائل صحية للملح؟",
        },
        answer: {
          en: "Herbs, spices, lemon juice, and garlic.",
          ar: "الأعشاب، التوابل، عصير الليمون، والثوم.",
        },
      },
      {
        id: 13,
        question: {
          en: "How can seniors improve appetite if they eat very little?",
          ar: "كيف يمكن تحسين الشهية عند المسنين إذا كانوا يأكلون قليلاً؟",
        },
        answer: {
          en: "Eating small, frequent meals and adding colorful, appealing foods.",
          ar: "تناول وجبات صغيرة متكررة وإضافة أطعمة ملونة وجذابة.",
        },
      },
      {
        id: 14,
        question: {
          en: "Why is breakfast important for seniors?",
          ar: "لماذا الإفطار مهم للمسنين؟",
        },
        answer: {
          en: "It boosts energy, improves focus, and supports stable blood sugar.",
          ar: "يعزز الطاقة، يحسن التركيز، ويدعم استقرار السكر.",
        },
      },
    ],
  },
  {
    key: "special-diets",
    icon: "heart",
    title: {
      en: "Special Diets for Seniors",
      ar: "الحميات الخاصة للمسنين",
    },
    questions: [
      {
        id: 15,
        question: {
          en: "What diet is recommended for heart health?",
          ar: "ما النظام الغذائي الموصى به لصحة القلب؟",
        },
        answer: {
          en: "The Mediterranean diet - rich in fruits, vegetables, fish, and whole grains.",
          ar: "حمية البحر المتوسط - غنية بالفواكه، الخضروات، الأسماك، والحبوب الكاملة.",
        },
      },
      {
        id: 16,
        question: {
          en: "What foods help manage diabetes?",
          ar: "أطعمة تساعد في التحكم بالسكري؟",
        },
        answer: {
          en: "Low-sugar fruits, whole grains, lean proteins, and fiber-rich meals.",
          ar: "فواكه منخفضة السكر، حبوب كاملة، بروتينات خفيفة، ووجبات غنية بالألياف.",
        },
      },
      {
        id: 17,
        question: {
          en: "What foods should seniors with high cholesterol avoid?",
          ar: "أطعمة يجب أن يتجنبها المسنون ذوو الكوليسترول المرتفع؟",
        },
        answer: {
          en: "Fried foods, fatty meats, full-fat dairy, and processed snacks.",
          ar: "الأطعمة المقلية، اللحوم الدهنية، منتجات الألبان كاملة الدسم، والوجبات الخفيفة المصنعة.",
        },
      },
      {
        id: 18,
        question: {
          en: "What diet supports bone health?",
          ar: "ما النظام الغذائي الداعم لصحة العظام؟",
        },
        answer: {
          en: "Foods high in calcium and vitamin D, such as milk, yogurt, and leafy greens.",
          ar: "أطعمة غنية بالكالسيوم وفيتامين د مثل الحليب، الزبادي، والخضروات الورقية.",
        },
      },
      {
        id: 19,
        question: {
          en: "What foods should seniors with kidney issues limit?",
          ar: "أطعمة يجب أن يحد منها المسنون المصابون بمشاكل كلوية؟",
        },
        answer: {
          en: "High-salt foods, red meat, and high-potassium foods (if doctor advises).",
          ar: "الأطعمة عالية الملح، اللحوم الحمراء، والأطعمة الغنية بالبوتاسيوم (حسب إرشادات الطبيب).",
        },
      },
      {
        id: 20,
        question: {
          en: "How can seniors reduce inflammation through diet?",
          ar: "كيف يمكن تقليل الالتهابات عبر النظام الغذائي؟",
        },
        answer: {
          en: "Eating fruits, vegetables, fish, nuts, and avoiding processed foods.",
          ar: "تناول الفواكه، الخضروات، الأسماك، المكسرات، وتجنب الأطعمة المصنعة.",
        },
      },
    ],
  },
  {
    key: "meal-planning-safe-eating",
    icon: "clipboard",
    title: {
      en: "Meal Planning & Safe Eating",
      ar: "تخطيط الوجبات والأكل الآمن",
    },
    questions: [
      {
        id: 21,
        question: {
          en: "What makes a balanced meal for seniors?",
          ar: "مكونات الوجبة المتوازنة للمسنين؟",
        },
        answer: {
          en: "A combination of protein, whole grains, vegetables, and healthy fats.",
          ar: "مزيج من البروتين، الحبوب الكاملة، الخضروات، والدهون الصحية.",
        },
      },
      {
        id: 22,
        question: {
          en: "Why is meal planning helpful for older adults?",
          ar: "لماذا يفيد تخطيط الوجبات كبار السن؟",
        },
        answer: {
          en: "It ensures balanced nutrition and makes cooking easier and safer.",
          ar: "يضمن تغذية متوازنة ويجعل الطهي أسهل وأكثر أمانًا.",
        },
      },
      {
        id: 23,
        question: {
          en: "What are simple meal ideas for seniors?",
          ar: "أفكار وجبات بسيطة للمسنين؟",
        },
        answer: {
          en: "Vegetable soup, baked chicken, grilled fish, salads, and oatmeal.",
          ar: "شوربة خضار، دجاج مخبوز، سمك مشوي، سلطات، وشوفان.",
        },
      },
      {
        id: 24,
        question: {
          en: "Why should seniors avoid skipping meals?",
          ar: "لماذا يجب تجنب تخطي الوجبات؟",
        },
        answer: {
          en: "It can cause fatigue, dizziness, and unstable blood sugar.",
          ar: "قد يسبب الإرهاق، الدوخة، وعدم استقرار السكر.",
        },
      },
      {
        id: 25,
        question: {
          en: "What foods are easy to chew for seniors with dental issues?",
          ar: "أطعمة سهلة المضغ لمن يعانون مشاكل بالأسنان؟",
        },
        answer: {
          en: "Soft fruits, mashed vegetables, yogurt, soups, and scrambled eggs.",
          ar: "فواكه طرية، خضروات مهروسة، زبادي، شوربات، وبيض مخفوق.",
        },
      },
      {
        id: 26,
        question: {
          en: "How can seniors prevent food poisoning?",
          ar: "كيف يمكن للمسنين الوقاية من التسمم الغذائي؟",
        },
        answer: {
          en: "By storing food properly, checking expiration dates, and reheating fully.",
          ar: "بتخزين الطعام بشكل صحيح، التحقق من تواريخ الصلاحية، وإعادة التسخين جيدًا.",
        },
      },
      {
        id: 27,
        question: {
          en: "Why is portion control important?",
          ar: "لماذا التحكم بالحصص مهم؟",
        },
        answer: {
          en: "It prevents overeating and maintains a healthy weight.",
          ar: "يمنع الإفراط في الأكل ويحافظ على وزن صحي.",
        },
      },
      {
        id: 28,
        question: {
          en: "What is a good way for seniors to get enough vitamins?",
          ar: "طريقة جيدة للحصول على الفيتامينات للمسنين؟",
        },
        answer: {
          en: "Eating colorful meals and taking supplements only if prescribed.",
          ar: "تناول وجبات ملونة وأخذ المكملات فقط عند وصفها.",
        },
      },
      {
        id: 29,
        question: {
          en: "How does reducing sugar help seniors?",
          ar: "كيف يفيد تقليل السكر المسنين؟",
        },
        answer: {
          en: "It improves energy, protects teeth, and reduces diabetes risk.",
          ar: "يحسن الطاقة، يحمي الأسنان، ويقلل خطر السكري.",
        },
      },
      {
        id: 30,
        question: {
          en: "What should seniors do if they struggle to prepare meals?",
          ar: "ماذا يفعل المسنون إذا واجهوا صعوبة في تحضير الوجبات؟",
        },
        answer: {
          en: "Use meal delivery services, prepare simple meals, or get caregiver support.",
          ar: "استخدام خدمات توصيل الوجبات، تحضير وجبات بسيطة، أو طلب دعم مقدم الرعاية.",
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

export default function ElderNutritionDietFaq() {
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
            href="/community/elder/mobility-safety"
            className="inline-flex items-center gap-2 rounded-full bg-[#7bb2c1] px-6 py-3 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-[#ff9fa8]"
          >
            <ArrowLeftIcon className={`h-4 w-4 ${isArabic ? "-scale-x-100" : ""}`} />
            {getText(PAGE_TEXT.previous, lang)}
          </Link>
          <span />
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
  if (icon === "apple") return <AppleIcon className={className} />;
  if (icon === "utensils") return <UtensilsIcon className={className} />;
  if (icon === "heart") return <HeartIcon className={className} />;
  return <ClipboardIcon className={className} />;
}

function ArrowLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7 7-7-7 7-7" />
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

function UtensilsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7.5 2a3.5 3.5 0 0 1 0 7H7V22H5V9h-.5a3.5 3.5 0 1 1 3-5.6A3.5 3.5 0 0 1 7.5 2Zm8 0h2v11.5a4.5 4.5 0 1 1-2 0V2Z" />
    </svg>
  );
}

function HeartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 21s-7-4.4-9.3-8.2C.9 9.8 2.4 6 6.1 6c2.2 0 3.2 1.2 3.9 2.3.7-1.1 1.7-2.3 3.9-2.3 3.7 0 5.2 3.8 3.4 6.8C19 16.6 12 21 12 21Z" />
    </svg>
  );
}

function ClipboardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M9 2h6a2 2 0 0 1 2 2h3v18H4V4h3a2 2 0 0 1 2-2Zm0 2v2h6V4H9Zm-1 6h8v2H8v-2Zm0 4h8v2H8v-2Z" />
    </svg>
  );
}
