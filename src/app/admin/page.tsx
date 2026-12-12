import Link from "next/link";
import {
  ArrowRight, Armchair, CalendarDays, ChartColumn, CircleCheck, CircleX,
  Clapperboard, Coins, Film, Flame, ListChecks, Ticket, type LucideIcon,
} from "lucide-react";
import { adminGet } from "@/api/cinema";
import { BookingTable } from "@/components/admin-bookings";
import { getTranslations } from "@/i18n/server";
import { adminCopy } from "@/i18n/admin-copy";
import { money, type Count, type Statistics } from "@/types/cinema";

// Ҳар сатри график арзиши воқеии гурӯҳро нишон медиҳад.
function Bars({ title, data, emptyLabel }: { title: string; data: Count[]; emptyLabel: string }) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <section className="chart">
      <h2>{title}</h2>
      {data.length ? (
        <ul className="admin-bar-list">
          {data.map((item) => (
            <li key={item.name}>
              <div><span>{item.name}</span><strong>{item.value}</strong></div>
              <svg aria-hidden="true" viewBox="0 0 100 8" preserveAspectRatio="none">
                <rect className="chart-track" width="100" height="8" />
                <rect className="chart-fill" width={item.value / max * 100} height="8" />
              </svg>
            </li>
          ))}
        </ul>
      ) : <p>{emptyLabel}</p>}
    </section>
  );
}

// Ҳиссаи ҷойҳои броншуда аз зарфияти воқеии сеансҳо ҳисоб мешавад.
function SeatAvailability({ booked, available, t }: { booked: number; available: number; t: (text: string) => string }) {
  const total = booked + available;
  const percent = total ? booked / total * 100 : 0;
  return (
    <section className="chart availability-chart">
      <h2>{t("Booked vs available tickets")}</h2>
      <div className="availability-body">
        <div className="availability-ring">
          <svg aria-hidden="true" viewBox="0 0 120 120">
            <circle className="availability-track" cx="60" cy="60" r="48" pathLength="100" />
            {percent > 0 && <circle className="availability-fill" cx="60" cy="60" r="48" pathLength="100"
              strokeDasharray={percent + " " + (100 - percent)} transform="rotate(-90 60 60)" />}
          </svg>
          <div><strong>{Math.round(percent)}%</strong><span>{t("Booked")}</span></div>
        </div>
        <dl className="availability-legend">
          <div><dt><span className="chart-key chart-key-booked" />{t("Booked")}</dt><dd>{booked}</dd></div>
          <div><dt><span className="chart-key" />{t("Available")}</dt><dd>{available}</dd></div>
        </dl>
      </div>
      <progress className="availability-progress" aria-label={t("Share of seats booked")} max={100} value={percent} />
    </section>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; period?: string }> }) {
  const t = await getTranslations(adminCopy);
  const filters = await searchParams;
  const data = await adminGet<Statistics>("/admin/statistics", filters);
  const stats: [string, number | string, LucideIcon][] = [
    ["Total Movies", data.totalMovies, Film],
    ["Total Halls", data.totalHalls, Clapperboard],
    ["Total Sessions", data.totalSessions, CalendarDays],
    ["Total Tickets", data.totalTickets, Ticket],
    ["Booked Tickets", data.bookedTickets, CircleCheck],
    ["Available Tickets", data.availableTickets, Armchair],
    ["Total Bookings", data.totalBookings, ListChecks],
    ["Total Booking Value", money(data.totalBookingValue), Coins],
    ["Hot Tickets", data.hotTickets, Flame],
    ["Sold Out Sessions", data.soldOutSessions, CircleX],
  ];

  return (
    <>
      <div className="admin-heading">
        <h1>{t("Dashboard")}</h1>
        <Link href="/admin/bookings" className="admin-secondary">{t("View bookings")} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <form className="filters admin-filters dashboard-filters">
        <label>{t("From")}<input type="date" name="from" defaultValue={filters.from} /></label>
        <label>{t("To")}<input type="date" name="to" defaultValue={filters.to} /></label>
        <label>{t("Showtimes")}<select name="period" defaultValue={filters.period || ""}>
          <option value="">{t("All showtimes")}</option><option value="past">{t("Past")}</option><option value="upcoming">{t("Upcoming")}</option>
        </select></label>
        <button className="primary">{t("Apply")}</button>
        <Link href="/admin">{t("Clear filters")}</Link>
      </form>
      <div className="stats-grid">
        {stats.map(([name, value, Icon]) => (
          <div className="stat" key={name}>
            <p>{t(name)}</p>
            <span className="stat-icon"><Icon size={17} aria-hidden="true" /></span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="chart-grid">
        <SeatAvailability booked={data.bookedTickets} available={data.availableTickets} t={t} />
        <Bars title={t("Bookings by date")} data={data.bookingsByDate} emptyLabel={t("No bookings in this period.")} />
        <Bars title={t("Most popular movies")} data={data.popularMovies.slice(0, 8)} emptyLabel={t("No bookings in this period.")} />
        <Bars title={t("Bookings by hall type")} data={data.bookingsByHallType.map((item) => ({ ...item, name: t(item.name) }))} emptyLabel={t("No bookings in this period.")} />
      </div>
      <div className="admin-section-heading"><ChartColumn size={18} aria-hidden="true" /><h2>{t("Recent bookings")}</h2></div>
      <BookingTable rows={data.recentBookings} />
    </>
  );
}
