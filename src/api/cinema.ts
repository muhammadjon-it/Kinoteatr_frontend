import axios from "axios";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

// Token танҳо дар сервер аз HttpOnly cookie хонда мешавад.
export const adminCookie = "kino_admin";
export const receiptCookie = "kino_receipt";
export const api = axios.create({ baseURL: process.env.API_URL || "http://localhost:4000", timeout: 8000 });

export async function adminHeaders() {
  const token = (await cookies()).get(adminCookie)?.value;
  return { Authorization: "Bearer " + (token || "") };
}

// Дар як render санҷиши админ байни layout ва саҳифа муштарак аст.
export const requireAdmin = cache(async () => {
  const headers = await adminHeaders();
  if (headers.Authorization === "Bearer ") redirect("/login");
  try {
    const { data } = await api.get<{ email: string }>("/auth/me", { headers });
    return { email: data.email, headers };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) redirect("/login");
    throw new Error(apiError(error));
  }
});

// Хатои Axios-ро бе header-и махфӣ ба error boundary медиҳад.
export async function adminGet<T>(path: string, params?: Record<string, string | undefined>) {
  const { headers } = await requireAdmin();
  try {
    return (await api.get<T>(path, { headers, params })).data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) redirect("/login");
    throw new Error(apiError(error));
  }
}

export function apiError(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.data?.error || "Cinema API is unavailable. Try again.";
  return "Something went wrong. Try again.";
}
