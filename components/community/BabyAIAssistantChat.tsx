"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SVGProps } from "react";

import {
  getPreferredLanguage,
  onPreferredLanguageChange,
  setPreferredLanguage,
} from "@/lib/i18n/client-language";

type ChatRole = "ai" | "user";
type Language = "en" | "ar";

type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  time: string;
};

type BabyIntent = {
  patternsEn: readonly string[];
  patternsAr: readonly string[];
  en: string;
  ar: string;
};

const UI_TEXT = {
  en: {
    title: "Parenting AI Assistant",
    subtitle: "Ask me anything about newborn care, feeding, or sleep",
    welcome:
      "Hello! I'm your Parenting AI Assistant. I'm here to help answer your questions about newborn care, feeding, sleep patterns, and more. What would you like to know?",
    justNow: "Just now",
    placeholder: "Type your question here...",
    sendLabel: "Send message",
    suggestions: [
      "How often should I feed my newborn?",
      "What's the best way to establish a sleep routine?",
      "How do I know if my baby is getting enough milk?",
      "When can I start tummy time?",
    ],
    hello: "Hello! I'm here to help with all your parenting questions.",
    thanks: "You're welcome! Is there anything else you'd like to know about caring for your baby?",
    fallback:
      "I can help with newborn care, feeding, sleep basics, and safety routines. For urgent medical concerns, please contact your pediatrician.",
    directFallbackPrefix: "I understand you're asking about",
  },
  ar: {
    title: "المساعد الذكي للأبوة",
    subtitle: "اسألني عن رعاية حديثي الولادة أو التغذية أو النوم",
    welcome:
      "مرحباً! أنا مساعدك الذكي للأبوة. أنا هنا للإجابة عن أسئلتك حول رعاية حديثي الولادة، التغذية، أنماط النوم، والمزيد. ماذا تريد أن تعرف؟",
    justNow: "الآن",
    placeholder: "اكتب سؤالك هنا...",
    sendLabel: "إرسال الرسالة",
    suggestions: [
      "كم مرة يجب أن أرضع طفلي حديث الولادة؟",
      "ما أفضل طريقة لعمل روتين نوم للرضيع؟",
      "كيف أعرف أن طفلي يحصل على حليب كافٍ؟",
      "متى أبدأ وقت الاستلقاء على البطن؟",
    ],
    hello: "مرحباً! أنا هنا لمساعدتك في كل أسئلة رعاية طفلك.",
    thanks: "على الرحب والسعة! هل لديك أي أسئلة أخرى عن رعاية طفلك؟",
    fallback:
      "يمكنني المساعدة في رعاية حديثي الولادة، التغذية، أساسيات النوم، وروتين السلامة. للحالات الطبية الطارئة تواصل مع طبيب الأطفال.",
    directFallbackPrefix: "أفهم أنك تسأل عن",
  },
} as const;

const BABY_KNOWLEDGE_BASE: readonly BabyIntent[] = [
  {
    patternsEn: ["how often should i feed my newborn", "how often should i feed my baby", "feed my newborn"],
    patternsAr: ["كم مرة", "أرضع", "إطعام", "رضعة"],
    en: "Newborns usually feed every 2-3 hours, around 8-12 times per day.",
    ar: "عادةً يحتاج حديثو الولادة للرضاعة كل 2-3 ساعات، أي حوالي 8-12 مرة يومياً.",
  },
  {
    patternsEn: ["sleep routine", "bedtime routine", "establish sleep"],
    patternsAr: ["روتين نوم", "قبل النوم", "تنظيم النوم"],
    en: "Start with a consistent routine: warm bath, feeding, calm lights, and gentle soothing at the same time each night.",
    ar: "ابدأ بروتين ثابت: حمام دافئ، رضاعة، إضاءة هادئة، وتهدئة لطيفة في نفس الوقت كل ليلة.",
  },
  {
    patternsEn: ["enough milk", "getting enough milk", "wet diapers"],
    patternsAr: ["حليب كاف", "يكفي الحليب", "حفاضات مبللة"],
    en: "Signs include steady weight gain, around 6-8 wet diapers daily, and your baby seeming content after feeds.",
    ar: "من العلامات: زيادة الوزن بشكل منتظم، حوالي 6-8 حفاضات مبللة يومياً، وهدوء الطفل بعد الرضعات.",
  },
  {
    patternsEn: ["tummy time", "start tummy"],
    patternsAr: ["وقت البطن", "الاستلقاء على البطن"],
    en: "You can start tummy time in the first week for a few minutes, 2-3 times a day while supervised.",
    ar: "يمكن البدء بوقت البطن من الأسبوع الأول لبضع دقائق، 2-3 مرات يومياً مع المراقبة.",
  },
  {
    patternsEn: ["bathe my newborn", "newborn bath", "how often should i bathe"],
    patternsAr: ["استحمام", "حمام", "كم مرة أحمم"],
    en: "2-3 baths per week are usually enough for newborns unless there is extra mess.",
    ar: "عادةً يكفي تحميم حديث الولادة 2-3 مرات أسبوعياً ما لم يكن هناك اتساخ إضافي.",
  },
  {
    patternsEn: ["first bath", "when can i give my baby their first bath"],
    patternsAr: ["أول حمام", "متى أحمم لأول مرة"],
    en: "Give the first full bath after the umbilical cord stump falls off and heals.",
    ar: "يكون أول حمام كامل بعد سقوط بقايا الحبل السري والتئامها.",
  },
  {
    patternsEn: ["umbilical cord", "clean cord area"],
    patternsAr: ["الحبل السري", "منطقة السرة", "تنظيف السرة"],
    en: "Keep the cord area clean and dry. Use plain water and do not pull the stump.",
    ar: "حافظ على منطقة السرة نظيفة وجافة. استخدم ماءً عادياً ولا تسحب بقايا الحبل.",
  },
  {
    patternsEn: ["change diapers", "diaper change", "how often should i change diapers"],
    patternsAr: ["تغيير الحفاض", "حفاضات", "كم مرة أغير"],
    en: "Change diapers every 2-3 hours or whenever they are wet or soiled.",
    ar: "غيّر الحفاض كل 2-3 ساعات أو فور اتساخه أو بلله.",
  },
  {
    patternsEn: ["diaper rash", "prevent diaper rash"],
    patternsAr: ["التهاب الحفاض", "طفح الحفاض", "منع الطفح"],
    en: "Keep the area dry, clean gently, and use a protective diaper cream when needed.",
    ar: "حافظ على المنطقة جافة، نظف بلطف، واستخدم كريم واقٍ للحفاض عند الحاجة.",
  },
  {
    patternsEn: ["start breastfeeding", "breastfeeding", "breastfeed"],
    patternsAr: ["رضاعة طبيعية", "الرضاعة", "إرضاع"],
    en: "If possible, start breastfeeding within the first hour after birth.",
    ar: "إن أمكن، ابدئي الرضاعة الطبيعية خلال الساعة الأولى بعد الولادة.",
  },
  {
    patternsEn: ["feeding cues", "hunger cues"],
    patternsAr: ["علامات الجوع", "إشارات الرضاعة"],
    en: "Common cues are rooting, sucking hands, lip smacking, and increased alertness.",
    ar: "من العلامات الشائعة: البحث بالفم، مص اليدين، تحريك الشفاه، وزيادة الانتباه.",
  },
  {
    patternsEn: ["colostrum", "first milk"],
    patternsAr: ["اللبأ", "أول حليب"],
    en: "Colostrum is the first thick, nutrient-rich milk that supports immunity.",
    ar: "اللبأ هو أول حليب كثيف وغني بالمغذيات ويدعم مناعة الطفل.",
  },
  {
    patternsEn: ["mature milk", "when does mature milk come in"],
    patternsAr: ["الحليب الكامل", "متى ينزل الحليب"],
    en: "Mature milk often comes in around day 3-5 after birth.",
    ar: "غالباً يبدأ الحليب الكامل بالنزول بين اليوم 3 و5 بعد الولادة.",
  },
  {
    patternsEn: ["how many hours do newborns sleep", "newborn sleep hours"],
    patternsAr: ["كم ساعة ينام", "نوم حديث الولادة"],
    en: "Most newborns sleep around 16-18 hours per day in short cycles.",
    ar: "ينام معظم حديثي الولادة حوالي 16-18 ساعة يومياً على فترات قصيرة.",
  },
  {
    patternsEn: ["wake my baby for feeding", "should i wake my baby"],
    patternsAr: ["أوقظ طفلي", "إيقاظ للرضاعة"],
    en: "In the early weeks, yes. Wake your baby every 2-3 hours for feeding.",
    ar: "في الأسابيع الأولى نعم. أيقظ طفلك كل 2-3 ساعات للرضاعة.",
  },
  {
    patternsEn: ["where should my baby sleep", "safe sleep place", "crib or bassinet"],
    patternsAr: ["أين ينام", "مكان النوم", "سرير الطفل"],
    en: "Your baby should sleep on their back in a crib or bassinet in your room.",
    ar: "يجب أن ينام الطفل على ظهره في سرير أطفال داخل غرفتك.",
  },
  {
    patternsEn: ["co-sleeping", "is co sleeping safe", "sleep with baby"],
    patternsAr: ["النوم المشترك", "أنام مع طفلي"],
    en: "Bed-sharing is not recommended because it increases the risk of suffocation and SIDS.",
    ar: "لا يُنصح بالنوم المشترك على نفس السرير لأنه يزيد خطر الاختناق ومتلازمة موت الرضع المفاجئ.",
  },
  {
    patternsEn: ["what is sids", "sids"],
    patternsAr: ["متلازمة موت الرضع المفاجئ", "sids"],
    en: "SIDS is sudden unexplained infant death during sleep, often under one year of age.",
    ar: "متلازمة موت الرضع المفاجئ هي وفاة مفاجئة غير مفسرة للرضيع أثناء النوم، غالباً قبل عمر سنة.",
  },
  {
    patternsEn: ["reduce sids risk", "prevent sids"],
    patternsAr: ["تقليل خطر sids", "الوقاية من موت الرضع المفاجئ"],
    en: "Place baby on their back, use a firm mattress, and keep pillows, blankets, and toys out of the crib.",
    ar: "ضع الطفل على ظهره، استخدم فراشاً ثابتاً، وأبعد الوسائد والبطانيات والألعاب عن سرير الطفل.",
  },
] as const;

function isArabicText(text: string) {
  return /[\u0600-\u06FF]/.test(text);
}

function formatTime(lang: Language) {
  return new Date().toLocaleTimeString(lang === "ar" ? "ar-SA" : undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeMessage(text: string) {
  return text.trim().toLowerCase();
}

function matchIntent(message: string) {
  const lower = normalizeMessage(message);

  for (const intent of BABY_KNOWLEDGE_BASE) {
    const matchesEnglish = intent.patternsEn.some((pattern) => lower.includes(pattern));
    const matchesArabic = intent.patternsAr.some((pattern) => message.includes(pattern));
    if (matchesEnglish || matchesArabic) {
      return intent;
    }
  }

  return null;
}

export default function BabyAIAssistantChat() {
  const [lang, setLang] = useState<Language>(() => getPreferredLanguage());
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const preferred = getPreferredLanguage();
    return [{ id: "ai-initial", role: "ai", text: UI_TEXT[preferred].welcome, time: UI_TEXT[preferred].justNow }];
  });
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const greetingPatterns = useMemo(
    () => ["hello", "hi", "hey", "مرحبا", "مرحباً", "السلام عليكم"],
    [],
  );
  const thanksPatterns = useMemo(() => ["thank", "thanks", "شكرا", "شكراً"], []);

  useEffect(() => {
    if (!messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, isTyping]);

  const syncInitialMessage = useCallback((nextLang: Language) => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === "ai-initial") {
        return [
          {
            ...prev[0],
            text: UI_TEXT[nextLang].welcome,
            time: UI_TEXT[nextLang].justNow,
          },
        ];
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLang(nextLang);
      syncInitialMessage(nextLang);
    });
  }, [syncInitialMessage]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function autoResizeTextarea(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  function generateAIResponse(userText: string, responseLang: Language) {
    const lower = normalizeMessage(userText);
    const intent = matchIntent(userText);

    if (intent) {
      return responseLang === "ar" ? intent.ar : intent.en;
    }

    if (greetingPatterns.some((pattern) => lower.includes(pattern))) {
      return UI_TEXT[responseLang].hello;
    }

    if (thanksPatterns.some((pattern) => lower.includes(pattern))) {
      return UI_TEXT[responseLang].thanks;
    }

    if (responseLang === "ar") {
      return `${UI_TEXT.ar.directFallbackPrefix} "${userText}". ${UI_TEXT.ar.fallback}`;
    }

    return `${UI_TEXT.en.directFallbackPrefix} "${userText}". ${UI_TEXT.en.fallback}`;
  }

  function addUserMessage(text: string, messageLang: Language) {
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        role: "user",
        text,
        time: formatTime(messageLang),
      },
    ]);
  }

  function addAIMessage(text: string, messageLang: Language) {
    setMessages((prev) => [
      ...prev,
      {
        id: `ai-${Date.now()}`,
        role: "ai",
        text,
        time: formatTime(messageLang),
      },
    ]);
  }

  function handleSend(raw?: string) {
    const message = (raw ?? input).trim();
    if (!message || isTyping) return;

    const responseLang: Language = isArabicText(message) ? "ar" : lang;

    addUserMessage(message, responseLang);
    setInput("");
    setIsTyping(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "50px";
    }

    timeoutRef.current = setTimeout(() => {
      addAIMessage(generateAIResponse(message, responseLang), responseLang);
      setIsTyping(false);
    }, 1200);
  }

  function handleLanguageChange(nextLang: Language) {
    if (nextLang === lang) return;
    setPreferredLanguage(nextLang);
    setLang(nextLang);
    syncInitialMessage(nextLang);
  }

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 pb-10 pt-6 sm:pt-8">
      <section
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="mx-auto my-4 w-full max-w-[900px] overflow-hidden rounded-[10px] bg-white shadow-[0_5px_15px_rgba(0,0,0,0.12)] sm:my-8"
      >
        <header className="relative flex items-center gap-4 bg-[#3286af] px-6 py-5 text-white">
          <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-white text-[#3286af]">
            <RobotIcon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[1.3rem] font-semibold leading-tight">{UI_TEXT[lang].title}</h1>
            <p className="mt-1 text-[0.9rem] text-white/90">{UI_TEXT[lang].subtitle}</p>
          </div>

          <div className={`absolute top-4 flex gap-2 ${lang === "ar" ? "left-4" : "right-4"}`}>
            <button
              type="button"
              onClick={() => handleLanguageChange("en")}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                lang === "en"
                  ? "border-[#2f6f93] bg-white text-[#3286af]"
                  : "border-white/55 bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange("ar")}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                lang === "ar"
                  ? "border-[#2f6f93] bg-white text-[#3286af]"
                  : "border-white/55 bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              AR
            </button>
          </div>
        </header>

        <div className="bg-[#f8f8f8]">
          <div
            ref={messagesRef}
            className="max-h-[56vh] space-y-6 overflow-y-auto px-6 py-6"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-4 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "ai" && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6f3ff] text-[#3286af]">
                    <RobotIcon className="h-5 w-5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-[18px] px-6 py-4 ${
                    message.role === "user"
                      ? "rounded-br-[5px] bg-[#3286af] text-white"
                      : "rounded-bl-[5px] bg-[#cfdbe8] text-[#1f3658]"
                  }`}
                >
                  <p className="text-[1rem] leading-7">{message.text}</p>
                  <p className="mt-1 text-[0.7rem] text-current/70">{message.time}</p>
                </div>

                {message.role === "user" && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#3286af] text-white">
                    <UserIcon className="h-5 w-5" />
                  </div>
                )}
              </div>
            ))}

            {isTyping ? (
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6f3ff] text-[#3286af]">
                  <RobotIcon className="h-5 w-5" />
                </div>
                <div className="rounded-[18px] rounded-bl-[5px] bg-[#e6f3ff] px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#718096] [animation-delay:0ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#718096] [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#718096] [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            ) : null}

            <div className="mb-2 flex flex-wrap gap-3 pt-1">
              {UI_TEXT[lang].suggestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => handleSend(question)}
                  className="rounded-full border border-[#d9e1ea] bg-[#f2f5f8] px-5 py-2.5 text-[0.9rem] text-[#3286af] transition hover:bg-[#3286af] hover:text-white"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#d9e1ea] px-6 py-6">
            <div className="flex items-end gap-4">
              <textarea
                ref={textareaRef}
                value={input}
                rows={1}
                onInput={(event) => autoResizeTextarea(event.currentTarget)}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={UI_TEXT[lang].placeholder}
                className="min-h-[50px] flex-1 resize-none rounded-full border border-[#d4dde5] bg-white px-6 py-3 text-[1rem] text-[#2d3748] outline-none transition focus:border-[#3286af]"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || isTyping}
                className="inline-flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[#3286af] text-white transition hover:bg-[#4153ad] disabled:cursor-not-allowed disabled:opacity-60"
                aria-label={UI_TEXT[lang].sendLabel}
              >
                <SendIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function RobotIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M11 2h2v2h3a3 3 0 0 1 3 3v8a4 4 0 0 1-4 4h-1v3h-2v-3h-2v3H8v-3H7a4 4 0 0 1-4-4V7a3 3 0 0 1 3-3h3V2Zm-4 7v3h10V9H7Zm2 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
    </svg>
  );
}

function UserIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-7 16c0-3.3 3.1-5.2 7-5.2s7 1.9 7 5.2V21H5v-2Z" />
    </svg>
  );
}

function SendIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="m3 11.2 16.3-7.5c1-.5 2 .5 1.6 1.6L13.4 22c-.4 1-1.8 1-2.1-.1L9.6 15l-6.9-1.7c-1-.3-1.1-1.7.3-2.1ZM10.4 14l1.2 4.8L18.4 6l-8 8Z" />
    </svg>
  );
}
