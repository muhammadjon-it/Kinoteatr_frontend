"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ChevronDown, Film, Search, Ticket } from "lucide-react";
import { money, type Movie } from "@/types/cinema";
import { CinemaMark } from "./cinema-graphics";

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
  const path = usePathname();
  const moviesActive = path === "/" || path.startsWith("/movies/");
  return <div className="cinema">
    <header className="cinema-header"><div className="wrap header-inner">
      <Link className="wordmark" href="/"><CinemaMark />Kinohouse</Link>
      <nav aria-label="Main navigation">
        <Link href="/" aria-current={moviesActive ? "page" : undefined}><Film size={16} /> Movies</Link>
        <Link href="/tickets" aria-current={path === "/tickets" ? "page" : undefined}><Ticket size={16} /> Tickets</Link>
      </nav>
    </div></header>
    {children}
    <footer className="cinema-footer">
      <div className="wrap footer-inner">
        <div><Link className="wordmark" href="/"><CinemaMark />Kinohouse</Link><p>Film screenings in Dushanbe</p></div>
        <nav aria-label="Footer navigation"><Link href="/">Movies</Link><Link href="/tickets">Showtimes</Link><Link href="/login">Staff login</Link></nav>
      </div>
      <div className="wrap footer-note"><span>Kinohouse Cinema</span><span>Prices in TJS · Times in Dushanbe</span></div>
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
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const genres = [...new Set(movies.map((movie) => movie.genre))].sort();
  const shown = movies.filter((movie) => movie.title.toLowerCase().includes(search.trim().toLowerCase()) && (!genre || movie.genre === genre));
  return <section className="wrap catalogue" id="movies">
    <div className="section-title catalogue-title">
      <div><h2>Now showing</h2><p>{movies.length} {movies.length === 1 ? "film" : "films"} in the catalogue</p></div>
      <div className="filters">
        <label className="search"><Search size={18} /><input aria-label="Search movies" placeholder="Search movies" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <div className="select-control"><select aria-label="Genre" value={genre} onChange={(event) => setGenre(event.target.value)}><option value="">All genres</option>{genres.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown aria-hidden size={16} /></div>
      </div>
    </div>
    {!shown.length && <CinemaState icon={<Film size={24} />} title={movies.length ? "No films match your filters." : "No films are listed yet"}>
      {movies.length > 0 && <button className="secondary-action" type="button" onClick={() => { setSearch(""); setGenre(""); }}>Clear filters</button>}
    </CinemaState>}
    <div className="movie-grid">{shown.map((movie) => <Link className="movie-card" href={"/movies/" + movie.id} key={movie.id}>
      <div className="movie-art"><Picture src={movie.image} alt={movie.title + " poster"} className="poster" /><span>{movie.ageRating}</span></div>
      <div className="movie-card-body">
        <p className="metadata">{movie.genre} <span aria-hidden="true">·</span> {movie.duration} min</p>
        <h3>{movie.title}</h3>
        <div className="movie-card-bottom"><span>{movie.startingPrice === null ? "No available seats" : <>From <strong>{money(movie.startingPrice)}</strong></>}</span>
          <span className="card-cta">{movie.startingPrice === null ? "Details" : "Book now"} <ArrowRight size={15} /></span></div>
      </div>
    </Link>)}</div>
  </section>;
}
