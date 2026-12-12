import Link from "next/link";
import { Film } from "lucide-react";
import { CinemaFrame, CinemaState } from "@/components/public";

// Суроғаи гумшударо бо пайванд ба каталог нишон медиҳад.
export default function NotFound() {
  return <CinemaFrame><main className="wrap receipt"><CinemaState icon={<Film size={24} />} title="Page not found">
    <Link href="/" className="primary">Back to movies</Link>
  </CinemaState></main></CinemaFrame>;
}
