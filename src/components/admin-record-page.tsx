import { adminGet, api, requireAdmin } from "@/api/cinema";
import { AdminRecords, type Entity } from "@/components/admin-records";
import type { Hall, Movie, Session } from "@/types/cinema";

// Маълумоти ҷадвал ва интихобҳои форма дар сервер гирифта мешаванд.
export async function AdminRecordPage({ entity }: { entity: Entity }) {
  await requireAdmin();
  const [movies, halls, sessions] = await Promise.all([
    entity !== "halls" ? api.get<Movie[]>("/movies").then((res) => res.data) : [],
    entity !== "movies" ? api.get<Hall[]>("/halls").then((res) => res.data) : [],
    entity === "sessions" ? adminGet<Session[]>("/admin/sessions") : [],
  ]);
  const rows = { movies, halls, sessions }[entity];
  return <AdminRecords entity={entity} rows={rows} movies={movies} halls={halls} />;
}
