import Link from "next/link";
import { ArrowDown, ArrowRight, Clock3 } from "lucide-react";
import { getMovies } from "@/actions/public";
import { CinemaFrame, MovieCatalogue, Picture } from "@/components/public";
import { publicCopy } from "@/i18n/public-copy";
import { getTranslations } from "@/i18n/server";

export const dynamic = "force-dynamic";

// Барои баннер филми якуми дорои ҷойҳои озод интихоб мешавад.
export default async function HomePage() {
  const t = await getTranslations(publicCopy);
  const movies = await getMovies();
  const hero = movies.find((movie) => movie.startingPrice !== null) || movies[0];
  return <CinemaFrame><main>
    {hero && <section className="hero feature-hero">
      <Picture src={hero.banner} alt="" className="hero-image" priority />
      <div className="wrap hero-content">
        <p className="eyebrow">{t("Featured film")}</p>
        <h1>{hero.title}</h1>
        <p className="hero-meta"><span>{t(hero.genre)}</span><span><Clock3 size={16} /> {hero.duration} {t("min")}</span><span>{hero.ageRating}</span></p>
        <p className="hero-description">{hero.description}</p>
        <div className="hero-actions">
          <Link className="primary" href={"/movies/" + hero.id}>{t("View showtimes")} <ArrowRight size={18} /></Link>
          <a className="secondary-action" href="#movies">{t("Browse films")} <ArrowDown size={16} /></a>
        </div>
      </div>
    </section>}
    <MovieCatalogue movies={movies} />
  </main></CinemaFrame>;
}
