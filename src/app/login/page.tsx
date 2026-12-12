import Link from "next/link";
import { ArrowLeft, Clapperboard } from "lucide-react";
import { Login } from "@/components/login";
import { getTranslations } from "@/i18n/server";
import { adminCopy } from "@/i18n/admin-copy";
import { PreferenceControls } from "@/components/preferences";
import "../admin/admin.css";

// Вуруд барои кормандони кинотеатр.
export default async function LoginPage() {
  const t = await getTranslations(adminCopy);
  return (
    <main className="login-shell">
      <div className="admin-login-page">
        <Link href="/" className="admin-brand">
          <span className="admin-brand-mark"><Clapperboard size={20} aria-hidden="true" /></span>
          <span>Kinohouse</span>
        </Link>
        <div className="login-preferences"><PreferenceControls defaultTheme="light" /></div>
        <div className="admin-login-card">
          <h1>{t("Staff sign in")}</h1>
          <p>{t("Manage films, showtimes and bookings.")}</p>
          <Login />
        </div>
        <Link href="/" className="admin-login-back"><ArrowLeft size={16} aria-hidden="true" /> {t("Back to cinema")}</Link>
      </div>
    </main>
  );
}
