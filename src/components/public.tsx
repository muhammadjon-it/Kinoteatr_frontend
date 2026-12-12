"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ChevronDown, Film, Search, Ticket } from "lucide-react";
import { money, type Movie } from "@/types/cinema";
import { CinemaMark } from "./cinema-graphics";
import { publicCopy } from "@/i18n/public-copy";
import { PreferenceControls, useTranslations } from "@/components/preferences";

// Барои сурати гумшуда ҷойнишон нишон медиҳад. Баннер пеш аз постерҳо бор мешавад.
export function Picture({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  const [failed, setFailed] = useState("");
  const safe = /^https?:\/\//.test(src) || /^\/(?!\/)/.test(src);
  return <div className={"picture " + className}>
    <Film aria-hidden className="picture-icon" />
    {safe && failed !== src && (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} onError={() => setFailed(src)} />
    )}
  </div>;
}

export function CinemaFrame({ children }: { children: React.ReactNode }) {
  const t = useTranslations(publicCopy);
  const path = usePathname();
  const moviesActive = path === "/" || path.startsWith("/movies/");
  return <div className="cinema">
    <header className="cinema-header"><div className="wrap header-inner">
      <Link className="wordmark" href="/"><CinemaMark />Kinohouse</Link>
      <div className="header-actions"><nav aria-label={t("Main navigation")}>
        <Link href="/" aria-current={moviesActive ? "page" : undefined}><Film size={16} /> {t("Movies")}</Link>
        <Link href="/tickets" aria-current={path === "/tickets" ? "page" : undefined}><Ticket size={16} /> {t("Tickets")}</Link>
      </nav><PreferenceControls defaultTheme="dark" /></div>
    </div></header>
    {children}
    <footer className="cinema-footer">
      <div className="wrap footer-inner">
        <div><Link className="wordmark" href="/"><CinemaMark />Kinohouse</Link><p>{t("Film screenings in Dushanbe")}</p></div>
        <nav aria-label={t("Footer navigation")}><Link href="/">{t("Movies")}</Link><Link href="/tickets">{t("Showtimes")}</Link><Link href="/login">{t("Staff login")}</Link></nav>
      </div>
      <div className="wrap footer-note"><span>{t("Kinohouse Cinema")}</span><span>{t("Prices in TJS · Times in Dushanbe")}</span></div>
    </footer>
  </div>;
}

// Барои филтр, хатои API ва феҳристи холӣ як намуди равшан истифода мешавад.
export function CinemaState({ icon, title, children }: { icon: React.ReactNode; title: string; children?: React.ReactNode }) {
  return <div className="cinema-state">
    <div className="cinema-state-icon" aria-hidden="true">{icon}</div>
    <strong>{title}</strong>
    {children}
  </div>;
}

// Жанрҳо аз филмҳои API гирифта мешаванд.
export function MovieCatalogue({ movies }: { movies: Movie[] }) {
  const t = useTranslations(publicCopy);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const genres = [...new Set(movies.map((movie) => movie.genre))].sort();
  const shown = movies.filter((movie) => movie.title.toLowerCase().includes(search.trim().toLowerCase()) && (!genre || movie.genre === genre));
  return <section className="wrap catalogue" id="movies">
    <div className="section-title catalogue-title">
      <div><h2>{t("Now showing")}</h2><p>{t(movies.length === 1 ? "{count} film in the catalogue" : "{count} films in the catalogue").replace("{count}", String(movies.length))}</p></div>
      <div className="filters">
        <label className="search"><Search size={18} /><input aria-label={t("Search movies")} placeholder={t("Search movies")} value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <div className="select-control"><select aria-label={t("Genre")} value={genre} onChange={(event) => setGenre(event.target.value)}><option value="">{t("All genres")}</option>{genres.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select><ChevronDown aria-hidden size={16} /></div>
      </div>
    </div>
    {!shown.length && <CinemaState icon={<Film size={24} />} title={t(movies.length ? "No films match your filters." : "No films are listed yet")}>
      {movies.length > 0 && <button className="secondary-action" type="button" onClick={() => { setSearch(""); setGenre(""); }}>{t("Clear filters")}</button>}
    </CinemaState>}
    <div className="movie-grid">{shown.map((movie) => <Link className="movie-card" href={"/movies/" + movie.id} key={movie.id}>
      <div className="movie-art"><Picture src={movie.image} alt={movie.title + " poster"} className="poster" /><span>{movie.ageRating}</span></div>
      <div className="movie-card-body">
        <p className="metadata">{t(movie.genre)} <span aria-hidden="true">·</span> {movie.duration} {t("min")}</p>
        <h3>{movie.title}</h3>
        <div className="movie-card-bottom"><span>{movie.startingPrice === null ? t("No available seats") : <>{t("From")} <strong>{money(movie.startingPrice)}</strong></>}</span>
          <span className="card-cta">{t(movie.startingPrice === null ? "Details" : "Book now")} <ArrowRight size={15} /></span></div>
      </div>
    </Link>)}</div>
  </section>;
}
