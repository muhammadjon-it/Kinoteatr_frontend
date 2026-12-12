import { gunzipSync } from "node:zlib";
import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft, Ticket } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { receiptCookie } from "@/api/cinema";
import { CinemaFrame, CinemaState } from "@/components/public";
import { BookingCheck, CinemaMark, TicketDivider } from "@/components/cinema-graphics";
import { money, type Confirmation } from "@/types/cinema";
import { publicCopy } from "@/i18n/public-copy";
import { getTranslations } from "@/i18n/server";

// QR танҳо рамзи бронро дорад. Refresh дархости брон намефиристад.
export default async function SuccessPage() {
  const t = await getTranslations(publicCopy);
  const pieces = (await cookies()).getAll().filter((cookie) => cookie.name.startsWith(receiptCookie + "_"))
    .sort((a, b) => Number(a.name.split("_").at(-1)) - Number(b.name.split("_").at(-1)));
  let receipt: (Omit<Confirmation, "seats"> & { seats: string }) | null = null;
  try {
    const data = JSON.parse(gunzipSync(Buffer.from(pieces.map((piece) => piece.value).join(""), "base64url"), { maxOutputLength: 32000 }).toString("utf8"));
    if (typeof data.bookingCode === "string" && typeof data.seats === "string") receipt = data;
  } catch {
    // Агар тасдиқ мавҷуд набошад, пайванди бозгашт нишон меёбад.
  }

  return <CinemaFrame><main className="wrap receipt">
    {receipt ? <>
      <header className="receipt-heading"><BookingCheck /><h1>{t("Booking confirmed")}</h1><p>{t("Show this ticket when you arrive at the cinema.")}</p></header>
      <article className="receipt-card">
        <div className="receipt-main">
          <div className="receipt-brand"><CinemaMark /><span>Kinohouse</span><span>{t("Admission ticket")}</span></div>
          <h2>{receipt.movieTitle}</h2>
          <dl className="receipt-details">
            <div><dt>{t("Hall")}</dt><dd>{receipt.hallName}</dd></div>
            <div><dt>{t("Date")}</dt><dd>{receipt.date}</dd></div>
            <div><dt>{t("Showtime")}</dt><dd>{receipt.startTime}</dd></div>
            <div><dt>{t("Seats")}</dt><dd>{receipt.seats.split(",").join(", ")}</dd></div>
          </dl>
        </div>
        <TicketDivider />
        <div className="receipt-stub">
          <div><span>{t("Booking code")}</span><code>{receipt.bookingCode}</code><span>{t("Total")}</span><strong>{money(receipt.totalPrice)}</strong></div>
          <div className="qr"><QRCodeSVG value={receipt.bookingCode} size={148} marginSize={4} title={t("Booking code")} /></div>
        </div>
      </article>
    </> : <CinemaState icon={<Ticket size={25} />} title={t("No booking confirmation found")} />}
    <Link className="secondary-action" href="/"><ArrowLeft size={16} /> {t("Back to movies")}</Link>
  </main></CinemaFrame>;
}
