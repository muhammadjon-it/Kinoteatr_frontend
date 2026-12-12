import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getMovie, getSessions } from "@/actions/public";
import { CinemaFrame, Picture } from "@/components/public";
import { Checkout } from "@/components/checkout";
import { publicCopy } from "@/i18n/public-copy";
import { getTranslations } from "@/i18n/server";

// Саҳифаи филм бо сеанси аз Tickets интихобшуда кушода мешавад.
export default async function MoviePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ session?: string }> }) {
  const t = await getTranslations(publicCopy);
  const { id } = await params;
  const [movie, sessions, filters] = await Promise.all([getMovie(id), getSessions(id), searchParams]);
  if (!movie) notFound();
  return <CinemaFrame><main>
    <section className="hero movie-hero"><Picture src={movie.banner} alt="" className="hero-image" priority />
      <div className="wrap movie-intro"><Link href="/" className="back-link"><ArrowLeft size={16} /> {t("All movies")}</Link>
        <div><Picture src={movie.image} alt={movie.title + " poster"} className="poster" priority />
          <div><p className="eyebrow">{t(movie.genre)} / {movie.releaseYear}</p><h1>{movie.title}</h1><p className="metadata">{movie.duration} {t("min")} · {movie.ageRating} · {t(movie.language)}</p><p className="hero-description">{movie.description}</p></div>
        </div>
      </div>
    </section>
    <Checkout movieId={id} initial={sessions} preferred={filters.session} />
  </main></CinemaFrame>;
}
