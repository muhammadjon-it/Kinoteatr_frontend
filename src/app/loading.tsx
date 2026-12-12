import { publicCopy } from "@/i18n/public-copy";
import { getTranslations } from "@/i18n/server";

// Нақшаи боргирӣ ҷойи баннер ва постерҳоро пешакӣ нигоҳ медорад.
export default async function Loading() {
  const t = await getTranslations(publicCopy);
  return <main className="wrap catalogue" aria-label={t("Loading cinema")} aria-busy="true">
    <div className="skeleton loading-hero" />
    <div className="movie-grid">{[1, 2, 3, 4].map((id) => <div key={id} className="skeleton poster" />)}</div>
  </main>;
}
