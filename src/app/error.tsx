"use client";

import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { CinemaFrame, CinemaState } from "@/components/public";
import { publicCopy } from "@/i18n/public-copy";
import { useTranslations } from "@/components/preferences";

// Ҳангоми хатои шабака саҳифаро аз нав кушодан мумкин аст.
export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations(publicCopy);
  return <CinemaFrame><main className="wrap receipt"><CinemaState icon={<CircleAlert size={24} />} title={t("Could not load this page")}>
    <p>{t("Check that the cinema server is running, then try again.")}</p>
    <button className="primary" onClick={reset}>{t("Try again")}</button>
  </CinemaState><Link className="secondary-action" href="/">{t("Back to movies")}</Link></main></CinemaFrame>;
}
