"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

type ElderIntent = {
  patternsEn: readonly string[];
  patternsAr: readonly string[];
  en: string;
  ar: string;
};

const UI_TEXT = {
  en: {
    title: "Elder Care AI Assistant",
    subtitle: "Ask me anything about senior health, medication, daily care, or activities",
    welcome:
      "Hello! I'm your Elder Care AI Assistant. I'm here to help answer your questions about senior health, medication management, daily care routines, and more. What would you like to know?",
    justNow: "Just now",
    placeholder: "Type your question here...",
    sendLabel: "Send message",
    suggestions: [
      "How can I help manage my elderly parent's medications?",
      "What are some safe exercises for seniors?",
      "How do I recognize signs of cognitive decline?",
      "What should a balanced diet for seniors include?",
    ],
    hello: "Hello! How can I assist with elder care today?",
    thanks: "You're welcome! Any other questions?",
    fallback:
      "I understand you're asking about elder care. Could you provide more details? I can help with medication, safety, nutrition, and daily routines.",
  },
  ar: {
    title: "المساعد الذكي لرعاية المسنين",
    subtitle: "اسألني عن صحة المسنين، الأدوية، الرعاية اليومية أو الأنشطة",
    welcome:
      "مرحباً! أنا مساعدك الذكي لرعاية المسنين. أنا هنا للإجابة عن أسئلتك حول صحة المسنين، إدارة الأدوية، روتين الرعاية اليومية، والمزيد. ماذا تريد أن تعرف؟",
    justNow: "الآن",
    placeholder: "اكتب سؤالك هنا...",
    sendLabel: "إرسال",
    suggestions: [
      "كيف يمكنني المساعدة في إدارة أدوية والدي المسن؟",
      "ما هي التمارين الآمنة للمسنين؟",
      "كيف أميز علامات التدهور المعرفي؟",
      "ماذا يجب أن تتضمن التغذية المتوازنة للمسنين؟",
    ],
    hello: "مرحباً! كيف يمكنني مساعدتك في رعاية المسنين اليوم؟",
    thanks: "العفو! هل لديك أسئلة أخرى؟",
    fallback:
      "أفهم أنك تسأل عن رعاية المسنين. هل يمكنك توضيح أكثر؟ يمكنني المساعدة في الأدوية، السلامة، التغذية، والروتين اليومي.",
  },
} as const;

const ELDER_KNOWLEDGE_BASE: readonly ElderIntent[] = [
  {
    patternsEn: ["medication", "medications", "medicine", "pill", "drug"],
    patternsAr: ["دواء", "أدوية", "حبوب", "علاج"],
    en: "Use a pill organizer with days and times, set reminders, keep an updated medication list, and review medications regularly with the doctor.",
    ar: "استخدم منظم حبوب بالأيام والأوقات، واضبط تذكيرات، وحافظ على قائمة أدوية محدثة، وراجع الأدوية مع الطبيب بانتظام.",
  },
  {
    patternsEn: ["exercise", "exercises", "activity", "walking", "mobility"],
    patternsAr: ["تمارين", "نشاط", "مشي", "حركة", "توازن"],
    en: "Walking, swimming, tai chi, chair yoga, and light strength training with resistance bands are excellent low-impact options for seniors.",
    ar: "المشي، السباحة، تاي تشي، يوجا الكرسي، وتمارين القوة الخفيفة باستخدام أحزمة المقاومة خيارات ممتازة قليلة التأثير للمسنين.",
  },
  {
    patternsEn: ["cognitive", "memory", "confusion", "dementia", "forget"],
    patternsAr: ["معرفي", "ذاكرة", "ارتباك", "خرف", "نسيان"],
    en: "Watch for memory loss affecting daily activities, confusion with time or place, difficulty with familiar tasks, and mood or personality changes.",
    ar: "ابحث عن فقدان الذاكرة المؤثر على الأنشطة اليومية، والارتباك في الزمان أو المكان، وصعوبة في المهام المألوفة، وتغيرات المزاج أو الشخصية.",
  },
  {
    patternsEn: ["diet", "nutrition", "food", "meal", "hydrate"],
    patternsAr: ["تغذية", "غذاء", "نظام", "وجبات", "ترطيب"],
    en: "Focus on nutrient-dense meals: lean protein, vegetables, fruits, whole grains, healthy fats, enough fiber, and consistent hydration.",
    ar: "ركز على وجبات غنية بالمغذيات: بروتين خال من الدهون، خضروات، فواكه، حبوب كاملة، دهون صحية، ألياف كافية، وترطيب منتظم.",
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

function matchIntent(message: string) {
  const lower = message.toLowerCase();

  for (const intent of ELDER_KNOWLEDGE_BASE) {
    const matchesEnglish = intent.patternsEn.some((pattern) => lower.includes(pattern));
    const matchesArabic = intent.patternsAr.some((pattern) => message.includes(pattern));
    if (matchesEnglish || matchesArabic) {
      return intent;
    }
  }

  return null;
}

export default function ElderAIAssistantChat() {
  const [lang, setLang] = useState<Language>(() => getPreferredLanguage());
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const preferred = getPreferredLanguage();
    return [{ id: "elder-ai-initial", role: "ai", text: UI_TEXT[preferred].welcome, time: UI_TEXT[preferred].justNow }];
  });
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, isTyping]);

  const syncInitialMessage = useCallback((nextLang: Language) => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === "elder-ai-initial") {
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
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function autoResizeTextarea(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  function generateAIResponse(userText: string, responseLang: Language) {
    const lower = userText.toLowerCase();
    const intent = matchIntent(userText);

    if (intent) {
      return responseLang === "ar" ? intent.ar : intent.en;
    }

    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("مرحبا")) {
      return UI_TEXT[responseLang].hello;
    }

    if (lower.includes("thank") || lower.includes("شكرا") || lower.includes("شكراً")) {
      return UI_TEXT[responseLang].thanks;
    }

    return UI_TEXT[responseLang].fallback;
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
    }, 1300);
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
        <header className="relative flex items-center gap-4 bg-[#4a7b9d] px-6 py-5 text-white">
          <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-white text-[#4a7b9d]">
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
                  ? "border-[#3a6a8c] bg-white text-[#4a7b9d]"
                  : "border-white/50 bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange("ar")}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                lang === "ar"
                  ? "border-[#3a6a8c] bg-white text-[#4a7b9d]"
                  : "border-white/50 bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              AR
            </button>
          </div>
        </header>

        <div className="bg-[#f8f8f8]">
          <div ref={messagesRef} className="max-h-[56vh] space-y-6 overflow-y-auto px-6 py-6" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`flex gap-4 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                {message.role === "ai" && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6f3ff] text-[#4a7b9d]">
                    <RobotIcon className="h-5 w-5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-[18px] px-6 py-4 ${
                    message.role === "user"
                      ? "rounded-br-[5px] bg-[#4a7b9d] text-white"
                      : "rounded-bl-[5px] bg-[#e6f3ff] text-[#2d3748]"
                  }`}
                >
                  <p className="text-[1rem] leading-7">{message.text}</p>
                  <p className="mt-1 text-[0.7rem] text-current/70">{message.time}</p>
                </div>

                {message.role === "user" && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4a7b9d] text-white">
                    <UserIcon className="h-5 w-5" />
                  </div>
                )}
              </div>
            ))}

            {isTyping ? (
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6f3ff] text-[#4a7b9d]">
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
                  className="rounded-full border border-[#d9e1ea] bg-[#f2f5f8] px-5 py-2.5 text-[0.9rem] text-[#4a7b9d] transition hover:bg-[#4a7b9d] hover:text-white"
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
                className="min-h-[50px] flex-1 resize-none rounded-full border border-[#d4dde5] bg-white px-6 py-3 text-[1rem] text-[#2d3748] outline-none transition focus:border-[#4a7b9d]"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || isTyping}
                className="inline-flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[#4a7b9d] text-white transition hover:bg-[#3a6a8c] disabled:cursor-not-allowed disabled:opacity-60"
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
