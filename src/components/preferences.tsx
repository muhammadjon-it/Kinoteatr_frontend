"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Globe, Moon, Sun } from "lucide-react";
import {
  languageCookie, readLanguage, themeCookie, translator, type Language, type Messages, type Theme,
} from "@/i18n/settings";

type Preferences = { language: Language; theme: Theme | undefined };
const PreferenceContext = createContext<(Preferences & {
  chooseLanguage: (language: Language) => void;
  chooseTheme: (theme: Theme) => void;
}) | null>(null);

const labels = {
  Language: ["Забон", "Язык"],
  "Switch to light mode": ["Гузариш ба режими равшан", "Включить светлый режим"],
  "Switch to dark mode": ["Гузариш ба режими торик", "Включить тёмный режим"],
} as const;

function storePreference(key: string, value: string) {
  document.cookie = key + "=" + value + "; Path=/; Max-Age=31536000; SameSite=Lax";
}

// Тағйири забон матни серверро нав мекунад. Тағйири ранг бо CSS иҷро мешавад.
export function PreferenceProvider({ initial, children }: { initial: Preferences; children: React.ReactNode }) {
  const router = useRouter();
  const [language, setLanguage] = useState(initial.language);
  const [theme, setTheme] = useState(initial.theme);
  const value = {
    language,
    theme,
    chooseLanguage(next: Language) {
      if (next === language) return;
      storePreference(languageCookie, next);
      document.documentElement.lang = next;
      setLanguage(next);
      router.refresh();
    },
    chooseTheme(next: Theme) {
      storePreference(themeCookie, next);
      document.documentElement.dataset.theme = next;
      setTheme(next);
    },
  };
  return <PreferenceContext.Provider value={value}>{children}</PreferenceContext.Provider>;
}

export function usePreferences() {
  const preferences = useContext(PreferenceContext);
  if (!preferences) throw new Error("PreferenceProvider is missing");
  return preferences;
}

export function useTranslations(messages: Messages) {
  return translator(usePreferences().language, messages);
}

export function PreferenceControls({ defaultTheme }: { defaultTheme: Theme }) {
  const { language, theme, chooseLanguage, chooseTheme } = usePreferences();
  const t = translator(language, labels);
  const isDark = (theme || defaultTheme) === "dark";
  const toggleLabel = t(isDark ? "Switch to light mode" : "Switch to dark mode");

  return <div className="preference-controls">
    <label className="preference-language">
      <Globe aria-hidden="true" size={16} />
      <select aria-label={t("Language")} value={language} onChange={(event) => chooseLanguage(readLanguage(event.target.value))}>
        <option value="en" lang="en">English</option>
        <option value="tg" lang="tg">Тоҷикӣ</option>
        <option value="ru" lang="ru">Русский</option>
      </select>
      <ChevronDown aria-hidden="true" size={13} />
    </label>
    <button type="button" className="preference-theme" onClick={() => chooseTheme(isDark ? "light" : "dark")}
      aria-label={toggleLabel} title={toggleLabel}>
      {isDark ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
    </button>
  </div>;
}
