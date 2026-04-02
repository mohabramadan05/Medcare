"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getPreferredLanguage,
  onPreferredLanguageChange,
  setPreferredLanguage,
} from "@/lib/i18n/client-language";
import { createClient } from "@/utils/supabase/client";

type AuthMode = "login" | "signup";
type Locale = "en" | "ar";
type StatusTone = "idle" | "success" | "error";

type AuthStatus = {
  tone: StatusTone;
  message: string;
};

const copy = {
  en: {
    family: "Family",
    unity: "Trinity",
    tagline: "Connect with your linked baby and elder care records",
    login: "Login",
    signup: "Sign Up",
    fullName: "Full Name",
    fullNamePlaceholder: "Enter your full name",
    email: "Email",
    emailPlaceholder: "Enter your email",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    primaryLogin: "Login",
    primarySignup: "Create User Account",
    signingIn: "Signing in...",
    signingUp: "Creating account...",
    missingName: "Full name is required for user sign-up.",
    signupSuccess: "User account created successfully.",
    loginSuccess: "Logged in successfully.",
    signupConfirm:
      "Account created. If email confirmation is enabled, confirm your email, then log in.",
    unknownError: "Something went wrong. Please try again.",
  },
  ar: {
    family: "العائلة",
    unity: "ترينيتي",
    tagline: "اربط حسابك بملفات الأطفال وكبار السن المرتبطة بك",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    fullName: "الاسم الكامل",
    fullNamePlaceholder: "أدخل الاسم الكامل",
    email: "البريد الإلكتروني",
    emailPlaceholder: "أدخل بريدك الإلكتروني",
    password: "كلمة المرور",
    passwordPlaceholder: "أدخل كلمة المرور",
    primaryLogin: "دخول",
    primarySignup: "إنشاء حساب مستخدم",
    signingIn: "جاري تسجيل الدخول...",
    signingUp: "جاري إنشاء الحساب...",
    missingName: "الاسم الكامل مطلوب لإنشاء الحساب.",
    signupSuccess: "تم إنشاء حساب المستخدم بنجاح.",
    loginSuccess: "تم تسجيل الدخول بنجاح.",
    signupConfirm: "تم إنشاء الحساب. إذا كان تأكيد البريد مفعلا، أكد بريدك ثم سجل الدخول.",
    unknownError: "حدث خطأ غير متوقع. حاول مرة أخرى.",
  },
} as const;

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-6 w-6 items-center justify-center"
    >
      <span className="absolute h-3.5 w-3.5 rounded-full bg-[#ff9daa]" />
      <span className="absolute left-0 top-2.5 h-1.5 w-1.5 rounded-full bg-[#8fd9a8]" />
      <span className="absolute right-0 top-2.5 h-1.5 w-1.5 rounded-full bg-[#8bc2ff]" />
      <span className="absolute bottom-0 h-1.5 w-1.5 rounded-full bg-[#ffd67c]" />
    </span>
  );
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function readField(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function ensureUserProfile(params: { userId: string }) {
  const supabase = createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", params.userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (profile && profile.role !== "user") {
    await supabase.auth.signOut();
    throw new Error("This account is not assigned the user role.");
  }

  if (!profile) {
    await supabase.auth.signOut();
    throw new Error(
      "User profile was not created. Apply the Supabase profiles trigger migration and try again.",
    );
  }
}

export default function UserAuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [locale, setLocale] = useState<Locale>(() => getPreferredLanguage());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<AuthStatus>({
    tone: "idle",
    message: "",
  });

  const t = copy[locale];
  const isSignup = mode === "signup";
  const isArabic = locale === "ar";

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLocale(nextLang);
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const fullName = readField(formData, "fullName");
    const email = readField(formData, "email");
    const password = readField(formData, "password");

    if (isSignup && !fullName) {
      setStatus({ tone: "error", message: t.missingName });
      return;
    }

    setStatus({ tone: "idle", message: "" });
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              role: "user",
            },
          },
        });

        if (error) {
          throw error;
        }

        if (!data.user) {
          throw new Error("Sign-up succeeded but no user was returned.");
        }

        if (data.session) {
          await ensureUserProfile({ userId: data.user.id });
          setStatus({ tone: "success", message: t.signupSuccess });
          router.replace("/profile");
          router.refresh();
          return;
        }

        setMode("login");
        setStatus({
          tone: "success",
          message: t.signupConfirm,
        });
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("Login succeeded but no user was returned.");
      }

      await ensureUserProfile({ userId: data.user.id });
      setStatus({ tone: "success", message: t.loginSuccess });
      router.replace("/profile");
      router.refresh();
    } catch (error) {
      setStatus({ tone: "error", message: getErrorMessage(error, t.unknownError) });
    } finally {
      setIsSubmitting(false);
    }
  }

  const statusBoxClass =
    status.tone === "success"
      ? "mt-4 rounded-xl border border-[#c7ead9] bg-[#effbf4] px-3 py-2 text-center text-xs text-[#2f7250]"
      : status.tone === "error"
        ? "mt-4 rounded-xl border border-[#f4ccd4] bg-[#fff2f5] px-3 py-2 text-center text-xs text-[#a34558]"
        : "hidden";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#bfe8ff]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-white/35 blur-3xl" />
        <div className="absolute -right-20 top-1/3 h-72 w-72 rounded-full bg-[#8cd4f2]/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-56 w-md -translate-x-1/2 rounded-full bg-white/20 blur-3xl" />
      </div>

      <main className="relative mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center px-4 py-8 sm:px-6">
        <section
          dir={isArabic ? "rtl" : "ltr"}
          className="w-full max-w-105 rounded-[26px] border border-white/50 bg-white/95 p-6 shadow-[0_24px_60px_-24px_rgba(16,46,90,0.35)] backdrop-blur sm:p-9"
          aria-label="User portal authentication"
        >
          <div className="mb-7 flex items-center justify-center gap-2">
            {(["en", "ar"] as const).map((lang) => {
              const selected = locale === lang;

              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    if (lang === locale) return;
                    setLocale(lang);
                    setPreferredLanguage(lang);
                  }}
                  aria-pressed={selected}
                  className={[
                    "rounded-full px-4 py-2 text-xs font-semibold transition",
                    selected
                      ? lang === "en"
                        ? "bg-[#ff9baa] text-white shadow-sm"
                        : "bg-[#d9e8f8] text-[#18315b] shadow-sm"
                      : "bg-[#edf4fb] text-[#4b6488] hover:bg-[#e4eef8]",
                  ].join(" ")}
                >
                  {lang.toUpperCase()}
                </button>
              );
            })}
          </div>

          <div className="mb-8 text-center">
            <div className="mb-2 flex items-center justify-center gap-2 text-sm font-medium text-[#20365f]">
              <BrandMark />
              <div className="leading-tight">
                <p>{t.family}</p>
                <p>{t.unity}</p>
              </div>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-[#24467c]">NESTA</h1>
            <p className="mx-auto mt-3 max-w-[20rem] text-sm leading-5 text-[#6b7ca0]">{t.tagline}</p>
          </div>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mb-8 grid grid-cols-2 rounded-2xl bg-[#e5eff9] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => {
                setMode("login");
                setStatus({ tone: "idle", message: "" });
              }}
              className={[
                "rounded-xl px-4 py-3 text-sm font-semibold transition",
                !isSignup
                  ? "bg-[#f59aaa] text-white shadow-[0_8px_18px_-10px_rgba(245,154,170,0.9)]"
                  : "text-[#19315a] hover:bg-white/50",
              ].join(" ")}
            >
              {t.login}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => {
                setMode("signup");
                setStatus({ tone: "idle", message: "" });
              }}
              className={[
                "rounded-xl px-4 py-3 text-sm font-semibold transition",
                isSignup
                  ? "bg-[#f59aaa] text-white shadow-[0_8px_18px_-10px_rgba(245,154,170,0.9)]"
                  : "text-[#19315a] hover:bg-white/50",
              ].join(" ")}
            >
              {t.signup}
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} aria-busy={isSubmitting}>
            {isSignup ? (
              <div className="space-y-2">
                <label htmlFor="full-name" className="block text-sm font-semibold text-[#1f3560]">
                  {t.fullName}
                </label>
                <input
                  id="full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder={t.fullNamePlaceholder}
                  className="h-13 w-full rounded-xl border border-[#d8e2ee] bg-white px-4 text-[#20355e] outline-none transition placeholder:text-[#95a6c0] focus:border-[#9cc7ff] focus:ring-4 focus:ring-[#9cc7ff]/20 disabled:cursor-not-allowed disabled:bg-[#f8fbff]"
                  required={isSignup}
                  disabled={isSubmitting}
                />
              </div>
            ) : null}

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-[#1f3560]">
                {t.email}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                className="h-13 w-full rounded-xl border border-[#d8e2ee] bg-white px-4 text-[#20355e] outline-none transition placeholder:text-[#95a6c0] focus:border-[#9cc7ff] focus:ring-4 focus:ring-[#9cc7ff]/20 disabled:cursor-not-allowed disabled:bg-[#f8fbff]"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-[#1f3560]">
                {t.password}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder={t.passwordPlaceholder}
                className="h-13 w-full rounded-xl border border-[#d8e2ee] bg-white px-4 text-[#20355e] outline-none transition placeholder:text-[#95a6c0] focus:border-[#9cc7ff] focus:ring-4 focus:ring-[#9cc7ff]/20 disabled:cursor-not-allowed disabled:bg-[#f8fbff]"
                required
                disabled={isSubmitting}
                minLength={6}
              />
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-13 w-full rounded-xl bg-[#f496a5] px-4 text-base font-semibold text-white shadow-[0_14px_24px_-16px_rgba(244,150,165,0.9)] transition hover:bg-[#ef899a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f496a5]/30 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (isSignup ? t.signingUp : t.signingIn) : isSignup ? t.primarySignup : t.primaryLogin}
              </button>
            </div>
          </form>

          {status.message ? (
            <p className={statusBoxClass} aria-live="polite">
              {status.message}
            </p>
          ) : null}
        </section>
      </main>
    </div>
  );
}
