import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { adminGet } from "@/api/cinema";
import { AdminTickets } from "@/components/admin-tickets";
import { getTranslations } from "@/i18n/server";
import { adminCopy } from "@/i18n/admin-copy";
import type { Session, Ticket } from "@/types/cinema";

// Нархи ҷойҳо тавассути таҳрири сеанс тағйир меёбад.
export default async function AdminTicketsPage() {
  const [sessions, tickets] = await Promise.all([
    adminGet<Session[]>("/admin/sessions"), adminGet<Ticket[]>("/admin/tickets"),
  ]);
  const t = await getTranslations(adminCopy);
  return <><div className="admin-heading"><h1>{t("Tickets")}</h1><Link href="/admin/sessions" className="admin-secondary"><CalendarDays size={16} aria-hidden="true" /> {t("Manage sessions")}</Link></div>
    <AdminTickets sessions={sessions} tickets={tickets} /></>;
}
