"use client";

import { money, zones, type Seat } from "@/types/cinema";
import { CinemaScreen, CinemaSeat } from "./cinema-graphics";
import { publicCopy } from "@/i18n/public-copy";
import { useTranslations } from "@/components/preferences";

// Қаторҳо аз рӯи нақшаи Backend ва нархҳо аз ҷойҳои ҳоло дастрас нишон дода мешаванд.
export function SeatGrid({ seats, selected = [], onSelect, showPrices = false }: {
  seats: Seat[]; selected?: string[]; onSelect?: (id: string) => void; showPrices?: boolean;
}) {
  const t = useTranslations(publicCopy);
  const rows = new Map<string, Seat[]>();
  const chosen = new Set(selected);
  for (const seat of seats) {
    const row = rows.get(seat.row);
    if (row) row.push(seat);
    else rows.set(seat.row, [seat]);
  }

  return <div className="seat-plan" aria-label={t("Seat map")}>
    <div className="screen"><CinemaScreen /><span>{t("Screen")}</span></div>
    <div className="seat-scroll" tabIndex={0} aria-label={t("Seat rows")}>
      <div className="seat-rows">{[...rows].map(([row, rowSeats]) => <div className="seat-row" key={row}>
        <span className="row-label">{row}</span>
        {rowSeats.map((seat) => {
          const active = chosen.has(seat.seatId) && !seat.booked;
          const label = seat.seatId + (seat.booked ? ", " + t("booked") : ", " + t(seat.zone) + (seat.price ? ", " + money(seat.price) : ""));
          const style = "seat " + (seat.booked ? "booked" : active ? "selected" : seat.zone);
          const content = <><CinemaSeat crossed={seat.booked} /><span className="seat-number">{seat.number}</span></>;
          return onSelect ? <button key={seat.seatId} type="button" className={style} disabled={seat.booked} aria-label={label} aria-pressed={active} title={label} onClick={() => onSelect(seat.seatId)}>{content}</button>
            : <span key={seat.seatId} className={style} title={label} aria-label={label}>{content}</span>;
        })}
        <span className="row-label">{row}</span>
      </div>)}</div>
    </div>
    <ul className="seat-legend">{[...zones, "selected", "booked"].map((label) => {
      const zoneSeats = showPrices && seats.some((seat) => seat.zone === label);
      const quote = zoneSeats ? seats.find((seat) => seat.zone === label && !seat.booked) : undefined;
      return <li key={label}><span className={"seat " + label}><CinemaSeat crossed={label === "booked"} /></span>
        <span>{t(label)}{zoneSeats && <strong>{quote ? money(quote.price) : t("Sold out")}</strong>}</span>
      </li>;
    })}</ul>
  </div>;
}
