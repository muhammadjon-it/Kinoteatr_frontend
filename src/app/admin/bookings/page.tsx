import { adminGet, api } from "@/api/cinema";
import { BookingTable } from "@/components/admin-bookings";
import { getTranslations } from "@/i18n/server";
import { adminCopy } from "@/i18n/admin-copy";
import type { Booking, Movie } from "@/types/cinema";

// Бронҳо ва филтрҳои филм аз API гирифта мешаванд.
export default async function BookingsPage() {
  const bookings = await adminGet<Booking[]>("/admin/bookings");
  const { data: movies } = await api.get<Movie[]>("/movies");
  const t = await getTranslations(adminCopy);
  return <><div className="admin-heading"><h1>{t("Bookings")}</h1></div>
    <BookingTable rows={bookings} movies={movies} /></>;
}
