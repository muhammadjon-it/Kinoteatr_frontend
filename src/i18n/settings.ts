export type Language = "en" | "tg" | "ru";
export type Theme = "light" | "dark";
export type Messages = Readonly<Record<string, readonly [string, string, string?]>>;

export const languageCookie = "kino_language";
export const themeCookie = "kino_theme";

// Забон ва режими берун аз рӯйхат пешфарзро иваз намекунанд.
export function readLanguage(value: string | undefined): Language {
  return value === "tg" || value === "ru" ? value : "en";
}

export function readTheme(value: string | undefined): Theme | undefined {
  return value === "light" || value === "dark" ? value : undefined;
}

export function translator(language: Language, messages: Messages) {
  const index = { tg: 0, ru: 1, en: 2 } as const;
  return (text: string) => Object.hasOwn(messages, text) ? messages[text][index[language]] ?? text : text;
}
