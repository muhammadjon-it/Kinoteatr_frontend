import { getTickets } from "@/actions/public";
import { CinemaFrame } from "@/components/public";
import { Tickets } from "@/components/tickets";

export const dynamic = "force-dynamic";

// Натиҷаи аввалро сервер мегирад ва филтрҳо дар браузер кор мекунанд.
export default async function TicketsPage() {
  const initial = await getTickets();
  return <CinemaFrame><main className="wrap catalogue tickets-page"><div className="page-heading"><h1>Tickets</h1><p>Find a showtime and reserve your seats. All times are in Dushanbe.</p></div><Tickets initial={initial} /></main></CinemaFrame>;
}
