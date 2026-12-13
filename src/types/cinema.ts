// Шакли маълумоте, ки API ба саҳифаҳо мефиристад.
export type Zone = "front" | "middle" | "back";
export const zones: Zone[] = ["front", "middle", "back"];
export const hallTypes = ["Standard", "PRO", "VIP"];

export type Movie = {
  id: string;
  title: string;
  description: string;
  image: string;
  banner: string;
  genre: string;
  duration: number;
  releaseYear: number;
  ageRating: string;
  language: string;
  startingPrice: number | null;
};
export type Hall = {
  id: string;
  name: string;
  type: string;
  rows: number;
  seatsPerRow: number;
  frontRows: number;
  middleRows: number;
  backRows: number;
  capacity: number;
};
export type Session = {
  id: string;
  movieId: string;
  hallId: string;
  movieTitle: string;
  image: string;
  hallName: string;
  hallType: string;
  date: string;
  startTime: string;
  endsAt: string;
  prices: Record<Zone, number>;
  hot: boolean;
  started: boolean;
  available: number;
  capacity: number;
  startingPrice: number | null;
  oldPrice: number | null;
};
export type Seat = {
  seatId: string;
  row: string;
  number: number;
  zone: Zone;
  oldPrice: number;
  price: number;
  booked: boolean;
};
export type SeatMap = {
  seats: Seat[];
  hot: boolean;
  started: boolean;
  session: Session;
};
export type Ticket = Seat &
  Pick<Session, "movieTitle" | "hallName" | "date" | "startTime"> & {
    sessionId: string;
  };
export type Confirmation = {
  id: string;
  bookingCode: string;
  sessionId: string;
  movieId: string;
  movieTitle: string;
  hallName: string;
  hallType: string;
  date: string;
  startTime: string;
  seats: Pick<Seat, "seatId" | "price">[];
  totalPrice: number;
  createdAt: string;
};
export type Booking = Confirmation & { customerName: string; phone: string };
export type Count = { name: string; value: number };
export type Statistics = {
  totalMovies: number;
  totalHalls: number;
  totalSessions: number;
  totalTickets: number;
  bookedTickets: number;
  availableTickets: number;
  totalBookings: number;
  totalBookingValue: number;
  hotTickets: number;
  soldOutSessions: number;
  popularMovies: Count[];
  bookingsByDate: Count[];
  bookingsByHallType: Count[];
  recentBookings: Booking[];
};
export type Filters = Record<string, string>;

export function money(amount: number) {
  return amount.toFixed(2).replace(/\.?0+$/, "") + " TJS";
}

export function localTime(iso: string) {
  return new Date(Date.parse(iso) + 5 * 60 * 60 * 1000)
    .toISOString()
    .slice(11, 16);
}
