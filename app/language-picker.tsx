"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { publicPaths, type PublicLocale } from "./public-locales";

const preferenceKey = "io-public-language";
const languageChange = "io-public-language-change";

function subscribe(onChange: () => void) {
  window.addEventListener(languageChange, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(languageChange, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function browserSuggestion() {
  try {
    if (window.localStorage.getItem(preferenceKey)) return null;
  } catch {
    // The browser's language is still available when storage is blocked.
  }

  return navigator.languages
    .map((language) => language.split("-")[0].toLowerCase())
    .find((language) => language === "it" || language === "en") ?? null;
}

export function LanguagePicker({ locale, page }: {
  locale: PublicLocale;
  page: keyof typeof publicPaths;
}) {
  const suggested = useSyncExternalStore(subscribe, browserSuggestion, () => null);
  const paths = publicPaths[page];

  return (
    <nav className="language-picker" aria-label={locale === "it" ? "Lingua" : "Language"}>
      {(["it", "en"] as const).map((language) => {
        const description = language === "it" ? "Italiano" : "English";
        const label = suggested === language && locale !== language
          ? (language === "it" ? "Italiano (lingua del browser)" : "English (browser language)")
          : description;
        return (
          <Link
            key={language}
            href={paths[language]}
            hrefLang={language}
            lang={language}
            aria-label={label}
            aria-current={locale === language ? "page" : undefined}
            data-suggested={suggested === language && locale !== language}
            title={label}
            onClick={() => {
              try {
                window.localStorage.setItem(preferenceKey, language);
                window.dispatchEvent(new Event(languageChange));
              } catch {
                // The link works without browser storage.
              }
            }}
          >
            {language.toUpperCase()}
          </Link>
        );
      })}
    </nav>
  );
}
