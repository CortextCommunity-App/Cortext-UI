"use client";

import * as React from "react";
import { dictionaries, type Dictionary, type Locale } from "@/dictionaries";

export const LOCALE_STORAGE_KEY = "cortex_locale";

interface TranslationContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dict: Dictionary;
  t: (path: string, fallback?: string) => string;
}

const TranslationContext = React.createContext<TranslationContextType | null>(null);

let memoryLocale: Locale = "en";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOCALE_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): Locale {
  if (typeof window === "undefined") {
    return memoryLocale;
  }
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
    if (saved === "en" || saved === "km") {
      memoryLocale = saved;
      return saved;
    }
  } catch {
    // Storage unavailable
  }
  return memoryLocale;
}

function getServerSnapshot(): Locale {
  return "en";
}

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const locale = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLocale = React.useCallback((newLocale: Locale) => {
    memoryLocale = newLocale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
      localStorage.setItem(
        "cortex_language_store",
        JSON.stringify({ state: { language: newLocale }, version: 0 }),
      );
    } catch {
      // Storage unavailable
    }
    listeners.forEach((listener) => listener());
  }, []);

  const dict = dictionaries[locale] || dictionaries.en;

  const t = React.useCallback(
    (path: string, fallback?: string): string => {
      const keys = path.split(".");
      let current: unknown = dict;

      for (const key of keys) {
        if (current && typeof current === "object" && key in current) {
          current = (current as Record<string, unknown>)[key];
        } else {
          return fallback ?? path;
        }
      }

      return typeof current === "string" ? current : fallback ?? path;
    },
    [dict],
  );

  const value = React.useMemo(
    () => ({
      locale,
      setLocale,
      dict,
      t,
    }),
    [locale, setLocale, dict, t],
  );

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = React.useContext(TranslationContext);
  if (!context) {
    const defaultDict = dictionaries.en;
    return {
      locale: "en" as Locale,
      setLocale: () => {},
      dict: defaultDict,
      t: (path: string, fallback?: string) => {
        const keys = path.split(".");
        let current: unknown = defaultDict;
        for (const key of keys) {
          if (current && typeof current === "object" && key in current) {
            current = (current as Record<string, unknown>)[key];
          } else {
            return fallback ?? path;
          }
        }
        return typeof current === "string" ? current : fallback ?? path;
      },
    };
  }

  return context;
}

export const useLocale = useTranslation;
