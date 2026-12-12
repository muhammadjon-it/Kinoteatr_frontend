"use client";

import { useState } from "react";
import { Eye, Search } from "lucide-react";
import { money, type Booking, type Movie } from "@/types/cinema";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminTable } from "./admin-table";
import { useTranslations } from "@/components/preferences";
import { adminCopy } from "@/i18n/admin-copy";

// Тафсилоти брон танҳо дар интерфейси админ кушода мешавад.
export function BookingTable({ rows, movies }: { rows: Booking[]; movies?: Movie[] }) {
  const t = useTranslations(adminCopy);
  const [search, setSearch] = useState("");
  const [movie, setMovie] = useState("");
  const [date, setDate] = useState("");
  const [detail, setDetail] = useState<Booking | null>(null);
  const shown = rows.filter((row) => (!movie || row.movieId === movie) && (!date || row.date === date)
    && [row.bookingCode, row.customerName, row.phone].some((value) => value.toLowerCase().includes(search.trim().toLowerCase())));
  return <>
    {movies && <div className="filters admin-filters">
      <span className="admin-search">
        <Search size={16} aria-hidden="true" />
        <input placeholder={t("Search by code, name or phone")} aria-label={t("Search bookings")} value={search} onChange={(event) => setSearch(event.target.value)} />
      </span>
      <select aria-label={t("Movie")} value={movie} onChange={(event) => setMovie(event.target.value)}><option value="">{t("All films")}</option>{movies.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select>
      <input type="date" aria-label={t("Show date")} value={date} onChange={(event) => setDate(event.target.value)} />
    </div>}
    <AdminTable key={[search, movie, date].join("|")} rows={shown} columns={["Booking code", "Customer", "Phone", "Movie", "Hall", "Seats", "Total", "Show date", "Actions"]}
      render={(row) => <tr key={row.id}><td className="table-code"><code>{row.bookingCode}</code></td><td className="table-record">{row.customerName}</td><td>{row.phone}</td><td>{row.movieTitle}</td>
        <td>{row.hallName}</td><td>{row.seats.length}</td><td>{money(row.totalPrice)}</td><td>{row.date}</td><td><button type="button" className="table-action" aria-label={t("View")} title={t("View booking")} onClick={() => setDetail(row)}><Eye size={16} aria-hidden="true" /></button></td></tr>} />
    <Dialog open={!!detail} onOpenChange={(open) => !open && setDetail(null)}><DialogContent className="admin-dialog">
      <DialogHeader><DialogTitle>{t("Booking details")}</DialogTitle><DialogDescription>{detail?.bookingCode}</DialogDescription></DialogHeader>
      {detail && <dl className="booking-details">
        <div><dt>{t("Customer")}</dt><dd>{detail.customerName}</dd></div><div><dt>{t("Phone")}</dt><dd>{detail.phone}</dd></div>
        <div><dt>{t("Movie")}</dt><dd>{detail.movieTitle}</dd></div><div><dt>{t("Hall")}</dt><dd>{detail.hallName}</dd></div>
        <div><dt>{t("Showtime")}</dt><dd>{detail.date} · {detail.startTime}</dd></div>
        <div><dt>{t("Seats")}</dt><dd>{detail.seats.map((seat) => seat.seatId + " (" + money(seat.price) + ")").join(", ")}</dd></div>
        <div><dt>{t("Total")}</dt><dd>{money(detail.totalPrice)}</dd></div>
      </dl>}
    </DialogContent></Dialog>
  </>;
}
