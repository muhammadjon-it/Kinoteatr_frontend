import { cache } from "react";
import { cookies } from "next/headers";
import { languageCookie, readLanguage, readTheme, themeCookie, translator, type Messages } from "./settings";

// Layout ва саҳифа дар ҳар дархост як интихобро аз cookie мехонанд.
export const getPreferences = cache(async () => {
  const jar = await cookies();
  return {
    language: readLanguage(jar.get(languageCookie)?.value),
    theme: readTheme(jar.get(themeCookie)?.value),
  };
});

export async function getTranslations(messages: Messages) {
  return translator((await getPreferences()).language, messages);
}
