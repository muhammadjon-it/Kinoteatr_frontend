"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CalendarX2, Flame, Ticket } from "lucide-react";
import { createBooking, getSeats, getSessions } from "@/actions/public";
import { customerSchema } from "@/schemas/forms";
import { useSeats } from "@/store/seats";
import { money, type Session } from "@/types/cinema";
import { CinemaState } from "./public";
import { SeatGrid } from "./seat-grid";
import { publicCopy } from "@/i18n/public-copy";
import { useTranslations } from "@/components/preferences";

type Customer = { customerName: string; phone: string };

// Сана, зал ва вақт аз сеансҳои воқеии филм гирифта мешаванд.
export function Checkout({ movieId, initial, preferred }: { movieId: string; initial: Session[]; preferred?: string }) {
  const t = useTranslations(publicCopy);
  const first = initial.find((session) => session.id === preferred) || initial[0];
  const [date, setDate] = useState(first?.date || "");
  const [hall, setHall] = useState(first?.hallId || "");
  const [id, setId] = useState(first?.id || "");
  const { reset } = useSeats();
  const schedule = useQuery({ queryKey: ["schedule", movieId], queryFn: () => getSessions(movieId), initialData: initial, refetchInterval: 15000 });
  const sessions = schedule.data;
  const dates = [...new Set(sessions.map((session) => session.date))];
  const halls = sessions.filter((session, index, all) => session.date === date && all.findIndex((other) => other.date === date && other.hallId === session.hallId) === index);
  const times = sessions.filter((session) => session.date === date && session.hallId === hall);
  useEffect(() => { reset(); }, [id, reset]);

  function choose(nextDate: string, nextHall?: string) {
    const next = sessions.find((session) => session.date === nextDate && (!nextHall || session.hallId === nextHall));
    setDate(nextDate);
    setHall(next?.hallId || "");
    setId(next?.id || "");
  }

  return <section className="checkout-flow wrap">
    <div className="checkout-heading"><h2>{t("Choose a showtime")}</h2><p>{t("Showtimes are in Dushanbe local time.")}</p></div>
    {schedule.isError && <p className="form-error" role="alert">{t("Could not update showtimes.")} <button onClick={() => schedule.refetch()}>{t("Retry")}</button></p>}
    {!sessions.length ? <CinemaState icon={<CalendarX2 size={24} />} title={t("There are no upcoming showtimes.")} /> : <div className="showtime-filters filters">
      <label>{t("Date")}<select aria-label={t("Date")} value={dates.includes(date) ? date : ""} onChange={(event) => choose(event.target.value)}><option value="" disabled>{t("Choose a date")}</option>{dates.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>{t("Hall")}<select aria-label={t("Hall")} value={halls.some((item) => item.hallId === hall) ? hall : ""} onChange={(event) => choose(date, event.target.value)}><option value="" disabled>{t("Choose a hall")}</option>{halls.map((item) => <option key={item.hallId} value={item.hallId}>{item.hallName}</option>)}</select></label>
      <label>{t("Time")}<select aria-label={t("Time")} value={times.some((item) => item.id === id) ? id : ""} onChange={(event) => setId(event.target.value)}><option value="" disabled>{t("Choose a time")}</option>{times.map((item) => <option key={item.id} value={item.id}>{item.startTime}{item.hot ? " · " + t("Hot ticket") : ""}{item.available ? "" : " · " + t("Sold out")}</option>)}</select></label>
    </div>}
    {times.some((session) => session.id === id) && <BookingForm key={id} id={id} />}
  </section>;
}

// Ҳолати ҷойҳо мунтазам нав мешавад. Сервер нархи ниҳоиро тасдиқ мекунад.
function BookingForm({ id }: { id: string }) {
  const t = useTranslations(publicCopy);
  const router = useRouter();
  const lock = useRef(false);
  const { selected, toggle, reset } = useSeats();
  const [error, setError] = useState("");
  const query = useQuery({ queryKey: ["seats", id], queryFn: () => getSeats(id), refetchInterval: 5000 });
  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<Customer>({ resolver: zodResolver(customerSchema) });
  const map = query.data;
  const available = map?.seats.filter((seat) => selected.includes(seat.seatId) && !seat.booked) || [];
  const lost = selected.filter((seatId) => map?.seats.some((seat) => seat.seatId === seatId && seat.booked));
  const total = available.reduce((sum, seat) => sum + Math.round(seat.price * 100), 0) / 100;

  async function submit(customer: Customer) {
    if (lock.current || !map || map.started || !available.length || lost.length) return;
    lock.current = true;
    setError("");
    try {
      const form = new FormData();
      form.set("customerName", customer.customerName);
      form.set("phone", customer.phone);
      form.set("sessionId", id);
      for (const seat of available) form.append("seats", seat.seatId);
      const result = await createBooking(form);
      if (!result.ok) {
        setError(result.error || "Could not book seats.");
        await query.refetch();
        return;
      }
      reset();
      router.push("/success");
    } catch {
      setError("Could not reach the server. Check seat availability before trying again.");
      await query.refetch();
    } finally {
      lock.current = false;
    }
  }

  if (!map && query.isPending) return <div className="skeleton skeleton-wide" aria-label={t("Loading seats")} />;
  if (!map) return <p className="form-error" role="alert">{t("Could not load seats.")} <button onClick={() => query.refetch()}>{t("Try again")}</button></p>;

  return <div className="booking-grid">
    <section className="panel seat-panel"><div className="section-title"><div><h2>{t("Choose seats")}</h2><p>{t("{available} of {capacity} seats available").replace("{available}", String(map.session.available)).replace("{capacity}", String(map.session.capacity))}</p></div>{map.hot && <span className="hot"><Flame size={15} /> {t("Hot ticket")}</span>}</div>
      <SeatGrid seats={map.seats} selected={selected} onSelect={map.started ? undefined : toggle} showPrices />
    </section>
    <form className="panel summary" onSubmit={(event) => void handleSubmit(submit)(event)}>
      <div className="summary-heading"><span aria-hidden="true"><Ticket size={20} /></span><div><h2>{t("Your booking")}</h2><p>{map.session.hallName} · {map.session.date} · {map.session.startTime}</p></div></div>
      {map.started && <p role="status">{t("This showtime has started.")}</p>}
      {!map.started && !map.session.available && <p role="status">{t("Sold out")}</p>}
      {lost.length > 0 && <p className="form-error" role="alert">{t("Seats {seats} were just booked.").replace("{seats}", lost.join(", "))} <button type="button" onClick={() => lost.forEach(toggle)}>{t("Remove unavailable seats")}</button></p>}
      <div className="selection-summary">{available.length ? available.map((seat) => <div key={seat.seatId}><span>{seat.seatId}</span><span>{money(seat.price)}</span></div>) : <p>{t("Select seats from the map.")}</p>}</div>
      <div className="field">
        <label htmlFor="booking-name">{t("Name")}</label>
        <input id="booking-name" autoComplete="name" aria-invalid={!!errors.customerName}
          aria-describedby={errors.customerName ? "booking-name-error" : undefined} {...register("customerName")} />
        <small id="booking-name-error">{t(errors.customerName?.message || "")}</small>
      </div>
      <div className="field">
        <label htmlFor="booking-phone">{t("Phone")}</label>
        <input id="booking-phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? "booking-phone-error" : undefined} {...register("phone")} />
        <small id="booking-phone-error">{t(errors.phone?.message || "")}</small>
      </div>
      {query.isError && <p className="form-error" role="alert">{t("Could not refresh availability.")} <button type="button" onClick={() => query.refetch()}>{t("Retry")}</button></p>}
      {error && <p className="form-error" role="alert">{t(error)}</p>}
      <div className="total" aria-live="polite"><span>{t("Total")}</span><strong>{money(total)}</strong></div>
      <button className="primary" disabled={isSubmitting || !available.length || !!lost.length || map.started}>{t(isSubmitting ? "Reserving…" : "Book now")} <ArrowRight size={17} /></button>
    </form>
  </div>;
}
