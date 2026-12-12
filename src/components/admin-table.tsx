"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, List } from "lucide-react";
import { useTranslations } from "@/components/preferences";
import { adminCopy } from "@/i18n/admin-copy";

// Саҳифабандӣ баъди иваз шудани натиҷаҳо дар ҳудуди саҳифаҳои мавҷуд мемонад.
export function AdminTable<T>({ rows, columns, render }: { rows: T[]; columns: string[]; render: (row: T) => React.ReactNode }) {
  const t = useTranslations(adminCopy);
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const start = current * pageSize;
  const end = Math.min(start + pageSize, rows.length);

  return (
    <div className="table-panel">
      <div className="table-scroll" tabIndex={0} role="region" aria-label={t("Records table")}>
        <table>
          <thead><tr>{columns.map((item) => <th scope="col" key={item}>{t(item)}</th>)}</tr></thead>
          <tbody>
            {rows.length ? rows.slice(start, end).map(render) : (
              <tr><td className="table-empty" colSpan={columns.length}>
                <List size={22} aria-hidden="true" /><p>{t("No records to show.")}</p>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <span aria-live="polite">{rows.length ? t("{start}–{end} of {total}").replace("{start}", String(start + 1)).replace("{end}", String(end)).replace("{total}", String(rows.length)) : t("0 records")}</span>
        <div>
          <button type="button" aria-label={t("Previous page")} disabled={!current} onClick={() => setPage(current - 1)}><ChevronLeft size={16} aria-hidden="true" /></button>
          <span>{t("Page {current} of {count}").replace("{current}", String(current + 1)).replace("{count}", String(pageCount))}</span>
          <button type="button" aria-label={t("Next page")} disabled={current + 1 >= pageCount} onClick={() => setPage(current + 1)}><ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}
