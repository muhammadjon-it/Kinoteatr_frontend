"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock3, Flame, Search, Sofa, Ticket } from "lucide-react";
import { getTickets } from "@/actions/public";
import { hallTypes, money, type Session } from "@/types/cinema";
import { CinemaState, Picture } from "./public";
import { TicketDivider } from "./cinema-graphics";
import { publicCopy } from "@/i18n/public-copy";
import { useTranslations } from "@/components/preferences";

// Филтрҳо ва тахфифи зинда бо маълумоти Backend нав мешаванд.
export function Tickets({ initial }: { initial: Session[] }) {
  const t = useTranslations(publicCopy);
  const [hot, setHot] = useState(false);
  const [hallType, setHallType] = useState("");
  const [date, setDate] = useState("");
  const [available, setAvailable] = useState(false);
  const [search, setSearch] = useState("");
  const query = useQuery({
    queryKey: ["tickets", hot, hallType, date, available, search],
    queryFn: () => getTickets({ hot: String(hot), hallType, date, availability: available ? "available" : "", search }),
    initialData: !hot && !hallType && !date && !available && !search ? initial : undefined,
    refetchInterval: 10000,
    refetchIntervalInBackground: false,
  });

  function clearFilters() {
    setHot(false);
    setHallType("");
    setDate("");
    setAvailable(false);
    setSearch("");
  }

  return <>
    <div className="ticket-toolbar">
      <div className="filters ticket-tabs" aria-label={t("Ticket category")}>
        <button className={hot ? "" : "is-active"} aria-pressed={!hot} onClick={() => setHot(false)}>{t("All tickets")}</button>
        <button className={hot ? "is-active" : ""} aria-pressed={hot} onClick={() => setHot(true)}><Flame size={16} /> {t("Hot tickets")}</button>
      </div>
      <div className="filters ticket-filters">
        <label className="search"><Search size={17} /><input aria-label={t("Search tickets")} placeholder={t("Film or hall")} value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <select aria-label={t("Hall type")} value={hallType} onChange={(event) => setHallType(event.target.value)}><option value="">{t("All halls")}</option>{hallTypes.map((type) => <option key={type} value={type}>{t(type)}</option>)}</select>
        <input aria-label={t("Show date")} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        <label className="check"><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} /> {t("Available only")}</label>
      </div>
    </div>
    {query.isPending && <div className="ticket-grid" aria-label={t("Loading tickets")} aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton ticket-skeleton" />)}</div>}
    {query.isError && <CinemaState icon={<Ticket size={25} />} title={t("Could not load tickets")}><button className="secondary-action" onClick={() => query.refetch()}>{t("Try again")}</button></CinemaState>}
    {query.data?.length === 0 && <CinemaState icon={<Ticket size={25} />} title={t(hot ? "No hot tickets right now" : "No showtimes match your filters.")}>
      <button className="secondary-action" onClick={clearFilters}>{t("Clear filters")}</button>
    </CinemaState>}
    <div className="ticket-grid">{query.data?.map((session) => <article className="ticket-card" key={session.id}>
      <div className="ticket-main">
        <Picture src={session.image} alt="" className="ticket-poster" />
        <div className="ticket-info">
          <div className="ticket-status-line">{session.hot && <span className="hot"><Flame size={14} /> {t("Hot ticket")}</span>}</div>
          <h2>{session.movieTitle}</h2>
          <p className="ticket-hall"><Sofa size={16} /> {session.hallName}<span className="hall-type">{t(session.hallType)}</span></p>
          <p><Clock3 size={16} /> <time dateTime={session.date + "T" + session.startTime + "+05:00"}>{session.date} · {session.startTime}</time></p>
        </div>
      </div>
      <TicketDivider />
      <div className="ticket-stub">
        <div><p className={session.available ? "availability" : "availability sold-out"}>{session.available ? t("{count} seats left").replace("{count}", String(session.available)) : t("Sold out")}</p>
          {session.startingPrice !== null && <p className="ticket-price">{t("From")} <strong>{money(session.startingPrice)}</strong>{session.hot && session.oldPrice !== null && <del>{money(session.oldPrice)}</del>}</p>}
        </div>
        {session.available ? <Link className="primary" href={"/movies/" + session.movieId + "?session=" + session.id}>{t("Book now")} <ArrowRight size={16} /></Link> : <button className="primary" disabled>{t("Sold out")}</button>}
      </div>
    </article>)}</div>
  </>;
}
