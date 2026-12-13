import type { Metadata } from "next";
import { AppProvider } from "@/providers/app-provider";
import { PreferenceProvider } from "@/components/preferences";
import { getPreferences } from "@/i18n/server";
import "./globals.css";
import "./cinema.css";
import "./preferences.css";
import "./controls.css";

export const metadata: Metadata = { title: "Kinohouse", description: "Find your next film and reserve cinema seats." };

// Забон ва режим аз боргирии аввал ба HTML дода мешаванд.
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const preferences = await getPreferences();
  return <html lang={preferences.language} data-theme={preferences.theme}>
    <body>
      <PreferenceProvider initial={preferences}><AppProvider>{children}</AppProvider></PreferenceProvider>
    </body>
  </html>;
}
