import Link from "next/link";
import { Film } from "lucide-react";
import { CinemaFrame, CinemaState } from "@/components/public";
import { publicCopy } from "@/i18n/public-copy";
import { getTranslations } from "@/i18n/server";

// Суроғаи гумшударо бо пайванд ба каталог нишон медиҳад.
export default async function NotFound() {
  const t = await getTranslations(publicCopy);
  return <CinemaFrame><main className="wrap receipt"><CinemaState icon={<Film size={24} />} title={t("Page not found")}>
    <Link href="/" className="primary">{t("Back to movies")}</Link>
  </CinemaState></main></CinemaFrame>;
}
