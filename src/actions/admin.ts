"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminCookie, adminHeaders, api, apiError } from "@/api/cinema";
import { loginSchema } from "@/schemas/forms";
import { zones } from "@/types/cinema";

export async function loginAdmin(form: FormData) {
  const valid = loginSchema.safeParse(Object.fromEntries(form));
  if (!valid.success) return { error: "Enter your email and password." };
  try {
    const { data } = await api.post<{ token: string; expiresAt: number }>("/auth/login", valid.data);
    (await cookies()).set(adminCookie, data.token, {
      httpOnly: true, sameSite: "lax", path: "/", expires: new Date(data.expiresAt),
      secure: process.env.COOKIE_SECURE === "true",
    });
    return { ok: true };
  } catch (error) {
    return { error: apiError(error) };
  }
}

export async function logoutAdmin() {
  (await cookies()).delete(adminCookie);
  redirect("/login");
}

// FormData ба майдонҳои API табдил меёбад ва танҳо баъди муваффақият саҳифа нав мешавад.
export async function saveRecord(entity: string, form: FormData) {
  if (!["movies", "halls", "sessions"].includes(entity)) return { error: "Unknown record type." };
  const id = form.get("id");
  const body: Record<string, unknown> = Object.fromEntries(form);
  delete body.id;
  for (const field of ["duration", "releaseYear", "rows", "seatsPerRow", "frontRows", "middleRows", "backRows"]) {
    if (body[field] !== undefined) body[field] = Number(body[field]);
  }
  if (entity === "sessions") body.prices = Object.fromEntries(zones.map((zone) => [zone, Number(body[zone])]));
  try {
    const headers = await adminHeaders();
    if (id) await api.put("/" + entity + "/" + encodeURIComponent(String(id)), body, { headers });
    else await api.post("/" + entity, body, { headers });
    revalidatePath("/admin/" + entity);
    return { ok: true };
  } catch (error) {
    return { error: apiError(error) };
  }
}

export async function deleteRecord(entity: string, id: string) {
  if (!["movies", "halls", "sessions"].includes(entity)) return { error: "Unknown record type." };
  try {
    await api.delete("/" + entity + "/" + encodeURIComponent(id), { headers: await adminHeaders() });
    revalidatePath("/admin/" + entity);
    return { ok: true };
  } catch (error) {
    return { error: apiError(error) };
  }
}
