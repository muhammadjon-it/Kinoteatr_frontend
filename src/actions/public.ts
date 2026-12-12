"use server";

import { gzipSync } from "node:zlib";
import { cookies } from "next/headers";
import { api, apiError, receiptCookie } from "@/api/cinema";
import { customerSchema } from "@/schemas/forms";
import type { Confirmation, Filters, Movie, SeatMap, Session } from "@/types/cinema";
import axios from "axios";

// Каталог, ҷадвал ва харитаи ҷойҳоро аз Backend мегирад.
export async function getMovies() {
  return (await api.get<Movie[]>("/movies")).data;
}

export async function getMovie(id: string) {
  try {
    return (await api.get<Movie>("/movies/" + encodeURIComponent(id))).data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export async function getSessions(movieId: string) {
  return (await api.get<Session[]>("/sessions", { params: { movieId } })).data;
}

export async function getTickets(filters: Filters = {}) {
  try {
    return (await api.get<Session[]>("/tickets", { params: filters })).data;
  } catch (error) {
    throw new Error(apiError(error));
  }
}

export async function getSeats(id: string) {
  try {
    return (await api.get<SeatMap>("/sessions/" + encodeURIComponent(id) + "/seats")).data;
  } catch (error) {
    throw new Error(apiError(error));
  }
}

// Тасдиқи воқеиро барои саҳифаи Success дар browser session нигоҳ медорад.
export async function createBooking(form: FormData) {
  const valid = customerSchema.safeParse({ customerName: form.get("customerName"), phone: form.get("phone") });
  const seats = form.getAll("seats");
  if (!valid.success || !seats.length) return { error: "Enter your contact details and select a seat." };
  try {
    const { data } = await api.post<Confirmation>("/bookings", { ...valid.data, sessionId: form.get("sessionId"), seats });
    const receipt = { ...data, seats: data.seats.map((seat) => seat.seatId).join(",") };
    const json = JSON.stringify(receipt);
    // Ҷойҳои бисёрро ба қисмҳои хурд ҷудо мекунад, то маҳдуди cookie риоя шавад.
    const jar = await cookies();
    for (const cookie of jar.getAll().filter((cookie) => cookie.name.startsWith(receiptCookie + "_"))) jar.delete(cookie.name);
    const encoded = gzipSync(json).toString("base64url");
    for (let i = 0; i < encoded.length; i += 3000) {
      jar.set(receiptCookie + "_" + i / 3000, encoded.slice(i, i + 3000), { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.COOKIE_SECURE === "true" });
    }
    return { ok: true };
  } catch (error) {
    return { error: apiError(error) };
  }
}
