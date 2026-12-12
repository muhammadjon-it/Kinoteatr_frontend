import Link from "next/link";
import { ArrowUpRight, Clapperboard, LogOut, ShieldCheck } from "lucide-react";
import { logoutAdmin } from "@/actions/admin";
import { requireAdmin } from "@/api/cinema";
import { AdminBreadcrumbs, AdminNavigation } from "@/components/admin-navigation";
import { getTranslations } from "@/i18n/server";
import { adminCopy } from "@/i18n/admin-copy";
import { PreferenceControls } from "@/components/preferences";
import "./admin.css";

// Тарҳбандӣ танҳо пас аз санҷиши иҷозати админ намоиш дода мешавад.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const t = await getTranslations(adminCopy);
  return (
    <div className="admin">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin">
          <span className="admin-brand-mark"><Clapperboard size={20} aria-hidden="true" /></span>
          <span>Kinohouse<small>{t("Cinema management")}</small></span>
        </Link>
        <AdminNavigation />
        <form action={logoutAdmin} className="admin-logout">
          <button><LogOut size={18} aria-hidden="true" /> {t("Logout")}</button>
        </form>
      </aside>

      <div className="admin-body">
        <header>
          <AdminBreadcrumbs />
          <div className="admin-header-actions">
            <PreferenceControls defaultTheme="light" />
            <Link className="admin-public-link" href="/">{t("View cinema")} <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <span className="admin-account"><ShieldCheck size={17} aria-hidden="true" /><span>{user.email}</span></span>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
