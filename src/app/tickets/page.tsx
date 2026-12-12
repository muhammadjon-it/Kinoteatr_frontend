import { getTickets } from "@/actions/public";
import { CinemaFrame } from "@/components/public";
import { Tickets } from "@/components/tickets";
import { publicCopy } from "@/i18n/public-copy";
import { getTranslations } from "@/i18n/server";

export const dynamic = "force-dynamic";

// Натиҷаи аввалро сервер мегирад ва филтрҳо дар браузер кор мекунанд.
export default async function TicketsPage() {
  const t = await getTranslations(publicCopy);
  const initial = await getTickets();
  return <CinemaFrame><main className="wrap catalogue tickets-page"><div className="page-heading"><h1>{t("Tickets")}</h1><p>{t("Find a showtime and reserve your seats. All times are in Dushanbe.")}</p></div><Tickets initial={initial} /></main></CinemaFrame>;
}
