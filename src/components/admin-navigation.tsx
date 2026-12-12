"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "@/components/preferences";
import { adminCopy } from "@/i18n/admin-copy";
import { CalendarDays, ChevronRight, Film, LayoutDashboard, ListChecks, Sofa, Ticket } from "lucide-react";

const menu = [
  ["Dashboard", "/admin", LayoutDashboard],
  ["Movies", "/admin/movies", Film],
  ["Halls", "/admin/halls", Sofa],
  ["Sessions", "/admin/sessions", CalendarDays],
  ["Tickets", "/admin/tickets", Ticket],
  ["Bookings", "/admin/bookings", ListChecks],
] as const;

// Саҳифаи ҷорӣ дар меню ва барои экранхон нишон дода мешавад.
export function AdminNavigation() {
  const pathname = usePathname();
  const t = useTranslations(adminCopy);
  return (
    <nav aria-label={t("Admin navigation")}>
      {menu.map(([label, href, Icon]) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
          <Icon size={18} aria-hidden="true" />
          <span>{t(label)}</span>
        </Link>
      ))}
    </nav>
  );
}

// Номи бахш аз ҳамон рӯйхати меню гирифта мешавад.
export function AdminBreadcrumbs() {
  const pathname = usePathname();
  const t = useTranslations(adminCopy);
  const current = menu.find(([, href]) => href === pathname)?.[0] || "Dashboard";

  return (
    <nav className="admin-breadcrumb" aria-label={t("Breadcrumb")}>
      <Link href="/admin">{t("Admin")}</Link>
      <ChevronRight size={14} aria-hidden="true" />
      <span aria-current="page">{t(current)}</span>
    </nav>
  );
}
