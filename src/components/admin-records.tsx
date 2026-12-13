"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Armchair, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { deleteRecord, saveRecord } from "@/actions/admin";
import { getSeats } from "@/actions/public";
import { hallTypes, localTime, money, zones, type Hall, type Movie, type Seat, type Session } from "@/types/cinema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogCancel, AlertDialogTitle, AlertDialogDescription, AlertDialogHeader, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Picture } from "./public";
import { SeatGrid } from "./seat-grid";
import { AdminTable } from "./admin-table";
import { useTranslations } from "@/components/preferences";
import { adminCopy } from "@/i18n/admin-copy";

export type Entity = "movies" | "halls" | "sessions";
type RecordRow = Movie | Hall | Session;
type Field = { name: string; label: string; type?: string; min?: number; max?: number; step?: string; options?: [string, string][] };
const titles = { movies: "Movies", halls: "Halls", sessions: "Sessions" };
const singular = { movies: "movie", halls: "hall", sessions: "session" };
const columns = {
  movies: ["Poster", "Title", "Genre", "Duration", "Year", "Actions"],
  halls: ["Name", "Type", "Rows", "Seats per row", "Capacity", "Actions"],
  sessions: ["Movie", "Hall", "Date", "Start", "End", "Prices", "Actions"],
};

// Майдонҳо ва маҳдудиятҳои форма аз навъи сабт вобастаанд.
function recordFields(entity: Entity, movies: Movie[], halls: Hall[]): Field[] {
  if (entity === "movies") return [
    { name: "title", label: "Title" }, { name: "description", label: "Description", type: "textarea", max: 5000 },
    { name: "image", label: "Poster URL", max: 2048 }, { name: "banner", label: "Banner URL", max: 2048 },
    { name: "genre", label: "Genre" }, { name: "duration", label: "Duration (minutes)", type: "number", min: 1, max: 1440 },
    { name: "releaseYear", label: "Release year", type: "number", min: 1888, max: 2100 },
    { name: "ageRating", label: "Age rating", max: 12 }, { name: "language", label: "Language" },
  ];
  if (entity === "halls") return [
    { name: "name", label: "Hall name" }, { name: "type", label: "Type", options: hallTypes.map((type) => [type, type]) },
    { name: "rows", label: "Rows", type: "number", min: 1, max: 26 },
    { name: "seatsPerRow", label: "Seats per row", type: "number", min: 1, max: 100 },
    { name: "frontRows", label: "Front rows", type: "number", min: 0, max: 26 },
    { name: "middleRows", label: "Middle rows", type: "number", min: 0, max: 26 },
    { name: "backRows", label: "Back rows", type: "number", min: 0, max: 26 },
  ];
  return [
    { name: "movieId", label: "Movie", options: movies.map((movie) => [movie.id, movie.title]) },
    { name: "hallId", label: "Hall", options: halls.map((hall) => [hall.id, hall.name]) },
    { name: "date", label: "Date", type: "date" }, { name: "startTime", label: "Start time (Dushanbe)", type: "time" },
    ...zones.map((zone) => ({ name: zone, label: zone + " price (TJS)", type: "number", min: 0.01, max: 100000, step: "0.01" })),
  ];
}

// Зали холӣ барои preview аз андоза ва минтақаҳои зал сохта мешавад.
function previewHall(hall: Pick<Hall, "rows" | "seatsPerRow" | "frontRows" | "middleRows">): Seat[] {
  return Array.from({ length: hall.rows }, (_, index) => {
    const row = String.fromCharCode(65 + index);
    const zone: Seat["zone"] = index < hall.frontRows ? "front" : index < hall.frontRows + hall.middleRows ? "middle" : "back";
    return Array.from({ length: hall.seatsPerRow }, (_, seat) => ({ seatId: row + (seat + 1), row, number: seat + 1, zone, price: 0, oldPrice: 0, booked: false }));
  }).flat();
}

// Add/Edit ҳамон формаро истифода мебаранд. Дар хатои API dialog кушода мемонад.
function RecordEditor({ entity, row, fields, close }: { entity: Entity; row: RecordRow | null; fields: Field[]; close: () => void }) {
  const defaults = Object.fromEntries(fields.map((field) => [
    field.name, String((row as unknown as Record<string, string | number> | null)?.[field.name]
      ?? (row && "prices" in row ? row.prices[field.name as keyof Session["prices"]] : undefined) ?? ""),
  ]));
  const [error, setError] = useState("");
  const router = useRouter();
  const t = useTranslations(adminCopy);
  const { register, setValue, control, handleSubmit, formState: { isSubmitting, errors } } = useForm<Record<string, string>>({ defaultValues: defaults });
  const values = useWatch({ control });
  const layout = { rows: Number(values.rows), seatsPerRow: Number(values.seatsPerRow), frontRows: Number(values.frontRows), middleRows: Number(values.middleRows) };
  const validLayout = layout.rows > 0 && layout.rows <= 26 && layout.seatsPerRow > 0 && layout.seatsPerRow <= 100
    && Object.values(layout).every(Number.isInteger) && layout.frontRows >= 0 && layout.middleRows >= 0 && Number(values.backRows) >= 0
    && layout.frontRows + layout.middleRows + Number(values.backRows) === layout.rows;

  return <form className="edit-form" onSubmit={handleSubmit(async (input) => {
    setError("");
    const parsed = z.record(z.string(), z.string().trim().min(1)).safeParse(input);
    if (!parsed.success) return setError("Complete all fields.");
    if (entity === "halls" && !validLayout) return setError("Front, middle and back must add up to the total row count.");
    const form = new FormData();
    for (const [key, value] of Object.entries(parsed.data)) form.set(key, value);
    if (row) form.set("id", row.id);
    try {
      const result = await saveRecord(entity, form);
      if (!result.ok) return setError(result.error || "Could not save the record.");
      toast.success(t(row ? "Changes saved" : "Record added"));
      close();
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    }
  })}>
    <div className="edit-fields">{fields.map((field) => {
      const bound = register(field.name, { required: "Required" });
      const fieldError = errors[field.name]?.message;
      const id = "edit-" + field.name;
      const errorId = id + "-error";
      const control = { id, "aria-invalid": !!fieldError, "aria-describedby": fieldError ? errorId : undefined };
      return <div className="field" key={field.name}>
        <label htmlFor={id}>{t(field.label)}</label>
        {field.options ? <Select value={values[field.name] || ""} onValueChange={(value) => setValue(field.name, value, { shouldValidate: true })}>
          <SelectTrigger {...control}><SelectValue placeholder={t("Choose " + field.label.toLowerCase())} /></SelectTrigger>
          <SelectContent>{field.options.map(([value, label]) => <SelectItem key={value} value={value}>{field.name === "type" ? t(label) : label}</SelectItem>)}</SelectContent>
        </Select> : field.type === "textarea" ? <textarea {...control} required maxLength={field.max} {...bound} />
          : <input {...control} required type={field.type || "text"} min={field.min}
            max={field.type === "number" ? field.max : undefined} step={field.step}
            maxLength={field.type ? undefined : field.max || 160} {...bound} />}
        <small id={errorId}>{fieldError && t(fieldError)}</small>
      </div>;
    })}</div>
    {entity === "halls" && validLayout && <SeatGrid seats={previewHall(layout)} />}
    {error && <p className="form-error" role="alert">{t(error)}</p>}
    <div className="dialog-buttons"><button type="button" onClick={close}>{t("Cancel")}</button><button className="primary" disabled={isSubmitting}>{t(isSubmitting ? "Saving…" : "Save")}</button></div>
  </form>;
}

export function AdminRecords({ entity, rows, movies, halls }: { entity: Entity; rows: RecordRow[]; movies: Movie[]; halls: Hall[] }) {
  const router = useRouter();
  const t = useTranslations(adminCopy);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [movieId, setMovieId] = useState("");
  const [hallId, setHallId] = useState("");
  const [date, setDate] = useState("");
  const [editor, setEditor] = useState<{ row: RecordRow | null } | null>(null);
  const [removing, setRemoving] = useState<RecordRow | null>(null);
  const [removeError, setRemoveError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<"loading" | "error" | Seat[] | null>(null);
  const fields = recordFields(entity, movies, halls);
  const genres = [...new Set(movies.map((movie) => movie.genre))].sort();
  const visible = rows.filter((row) => {
    if ("genre" in row) return row.title.toLowerCase().includes(search.toLowerCase()) && (!genre || row.genre === genre);
    if ("prices" in row) return (!movieId || row.movieId === movieId) && (!hallId || row.hallId === hallId) && (!date || row.date === date);
    return row.name.toLowerCase().includes(search.toLowerCase());
  });

  async function view(row: RecordRow) {
    if ("rows" in row) return setPreview(previewHall(row));
    setPreview("loading");
    try {
      const map = await getSeats(row.id);
      setPreview((previous) => previous === "loading" ? map.seats : previous);
    } catch {
      setPreview((previous) => previous === "loading" ? "error" : previous);
    }
  }

  return <>
    <div className="admin-heading"><h1>{t(titles[entity])}</h1>
      <button className="primary" onClick={() => setEditor({ row: null })}><Plus size={17} /> {t("Add " + singular[entity])}</button></div>
    <div className="filters admin-filters">
      {entity !== "sessions" && <span className="admin-search">
        <Search size={16} aria-hidden="true" />
        <input aria-label={t("Search")} placeholder={t("Search " + titles[entity].toLowerCase())} value={search} onChange={(event) => setSearch(event.target.value)} />
      </span>}
      {entity === "movies" && <select aria-label={t("Genre")} value={genre} onChange={(event) => setGenre(event.target.value)}><option value="">{t("All genres")}</option>{genres.map((value) => <option key={value}>{value}</option>)}</select>}
      {entity === "sessions" && <>
        <select aria-label={t("Filter by movie")} value={movieId} onChange={(event) => setMovieId(event.target.value)}><option value="">{t("All films")}</option>{movies.map((movie) => <option key={movie.id} value={movie.id}>{movie.title}</option>)}</select>
        <select aria-label={t("Filter by hall")} value={hallId} onChange={(event) => setHallId(event.target.value)}><option value="">{t("All halls")}</option>{halls.map((hall) => <option key={hall.id} value={hall.id}>{hall.name}</option>)}</select>
        <input type="date" aria-label={t("Show date")} value={date} onChange={(event) => setDate(event.target.value)} />
      </>}
    </div>
    <AdminTable key={[search, genre, movieId, hallId, date].join("|")} rows={visible} columns={columns[entity]} render={(row) => <tr key={row.id}>
      {"genre" in row ? <><td><Picture src={row.image} alt="" className="small-poster" /></td><td className="table-record">{row.title}</td><td>{row.genre}</td><td>{row.duration} {t("min")}</td><td>{row.releaseYear}</td></>
        : "rows" in row ? <><td className="table-record">{row.name}</td><td>{t(row.type)}</td><td>{row.rows}</td><td>{row.seatsPerRow}</td><td>{row.capacity}</td></>
          : <><td className="table-record">{row.movieTitle}</td><td>{row.hallName}</td><td>{row.date}</td><td>{row.startTime}</td><td>{localTime(row.endsAt)}</td><td>{zones.map((zone) => <div key={zone}>{t(zone)}: {money(row.prices[zone])}</div>)}</td></>}
      <td>
        <div className="row-actions">
          {!("genre" in row) && <button type="button" aria-label={t("View seats")} title={t("View seats")} onClick={() => view(row)}><Armchair size={16} aria-hidden="true" /></button>}
          <button type="button" aria-label={t("Edit")} title={t("Edit")} onClick={() => setEditor({ row })}><Pencil size={16} aria-hidden="true" /></button>
          <button type="button" className="danger" aria-label={t("Delete")} title={t("Delete")} onClick={() => { setRemoveError(""); setRemoving(row); }}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>} />
    <Dialog open={!!editor} onOpenChange={(open) => !open && setEditor(null)}><DialogContent className="admin-dialog">
      <DialogHeader><DialogTitle>{t((editor?.row ? "Edit " : "Add ") + singular[entity])}</DialogTitle><DialogDescription>{t(editor?.row ? "Review the details before saving." : "Enter the details for this " + singular[entity] + ".")}</DialogDescription></DialogHeader>
      {editor && <RecordEditor entity={entity} fields={fields} row={editor.row} close={() => setEditor(null)} />}
    </DialogContent></Dialog>
    <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}><DialogContent className="admin-dialog">
      <DialogHeader><DialogTitle>{t("Seat layout")}</DialogTitle><DialogDescription>{t("Seats by row and pricing zone.")}</DialogDescription></DialogHeader>
      {Array.isArray(preview) ? <SeatGrid seats={preview} /> : <p>{t(preview === "error" ? "Could not load seats." : "Loading seats…")}</p>}
    </DialogContent></Dialog>
    <AlertDialog open={!!removing} onOpenChange={(open) => !open && !busy && setRemoving(null)}><AlertDialogContent className="admin-alert">
      <AlertDialogHeader><span className="delete-icon"><Trash2 size={19} aria-hidden="true" /></span><AlertDialogTitle>{t("Delete this " + singular[entity] + "?")}</AlertDialogTitle><AlertDialogDescription>{t("This action permanently removes the record when it has no related data.")}</AlertDialogDescription></AlertDialogHeader>
      {removeError && <p className="form-error" role="alert">{t(removeError)}</p>}
      <AlertDialogFooter><AlertDialogCancel disabled={busy}>{t("Cancel")}</AlertDialogCancel>
        <button className="primary danger-button" disabled={busy} onClick={async () => {
          if (!removing || busy) return;
          setBusy(true);
          try {
            const result = await deleteRecord(entity, removing.id);
            if (!result.ok) return setRemoveError(result.error || "Could not delete the record.");
            setRemoving(null);
            toast.success(t("Record deleted"));
            router.refresh();
          } catch {
            setRemoveError("Could not reach the server.");
          } finally {
            setBusy(false);
          }
        }}>{t(busy ? "Deleting…" : "Delete")}</button>
      </AlertDialogFooter>
    </AlertDialogContent></AlertDialog>
  </>;
}
