"use client";

import { useState } from "react";
import { money, type Session, type Ticket } from "@/types/cinema";
import { AdminTable } from "./admin-table";
import { useTranslations } from "@/components/preferences";
import { adminCopy } from "@/i18n/admin-copy";

// Билетҳо аз ҷойҳои сеанс бароварда мешаванд.
export function AdminTickets({ sessions, tickets }: { sessions: Session[]; tickets: Ticket[] }) {
  const t = useTranslations(adminCopy);
  const [sessionId, setSessionId] = useState(sessions[0]?.id || "");
  const [status, setStatus] = useState("");
  const visible = tickets.filter((item) => item.sessionId === sessionId && (!status || String(item.booked) === status));
  return <>
    <div className="filters admin-filters">
      <select className="ticket-session-field" aria-label={t("Session")} value={sessionId} onChange={(event) => setSessionId(event.target.value)}>
        <option value="" disabled>{t("Choose a session")}</option>{sessions.map((item) => <option value={item.id} key={item.id}>{item.movieTitle} · {item.hallName} · {item.date} {item.startTime}</option>)}
      </select>
      <select aria-label={t("Ticket status")} value={status} onChange={(event) => setStatus(event.target.value)}><option value="">{t("Any status")}</option><option value="false">{t("Available")}</option><option value="true">{t("Booked")}</option></select>
    </div>
    <AdminTable key={sessionId + status} rows={visible} columns={["Movie", "Hall", "Session", "Seat", "Zone", "Price", "Status"]} render={(item) => (
      <tr key={item.seatId}><td className="table-record">{item.movieTitle}</td><td>{item.hallName}</td><td>{item.date} · {item.startTime}</td><td>{item.seatId}</td>
        <td className="capitalize">{t(item.zone)}</td><td>{money(item.price)}</td><td><span className={"ticket-status " + (item.booked ? "occupied" : "")}>{t(item.booked ? "Booked" : "Available")}</span></td></tr>
    )} />
  </>;
}
