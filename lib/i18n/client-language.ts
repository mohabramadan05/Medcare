"use client";

export type AppLang = "en" | "ar";

export const PREFERRED_LANGUAGE_KEY = "preferredLanguage";
export const LANGUAGE_CHANGE_EVENT = "app-language-change";

function normalizeLanguage(value: string | null | undefined): AppLang {
  return value === "ar" ? "ar" : "en";
}

function readStoredLanguage(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return localStorage.getItem(PREFERRED_LANGUAGE_KEY);
  } catch {
    return null;
  }
}

export function getPreferredLanguage(): AppLang {
  if (typeof document === "undefined") {
    return "en";
  }

  // Keep initial SSR/CSR render deterministic by deriving from the document.
  return normalizeLanguage(document.documentElement.lang);
}

export function setPreferredLanguage(lang: AppLang) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(PREFERRED_LANGUAGE_KEY, lang);
  window.dispatchEvent(
    new CustomEvent<AppLang>(LANGUAGE_CHANGE_EVENT, {
      detail: lang,
    }),
  );
}

export function onPreferredLanguageChange(listener: (lang: AppLang) => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  // Sync persisted preference after mount without causing hydration mismatch.
  listener(normalizeLanguage(readStoredLanguage()));

  const customHandler = (event: Event) => {
    const detail = (event as CustomEvent<AppLang>).detail;
    listener(normalizeLanguage(detail));
  };

  const storageHandler = (event: StorageEvent) => {
    if (event.key !== PREFERRED_LANGUAGE_KEY) {
      return;
    }
    listener(normalizeLanguage(event.newValue));
  };

  window.addEventListener(LANGUAGE_CHANGE_EVENT, customHandler as EventListener);
  window.addEventListener("storage", storageHandler);
  return () => {
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, customHandler as EventListener);
    window.removeEventListener("storage", storageHandler);
  };
}
