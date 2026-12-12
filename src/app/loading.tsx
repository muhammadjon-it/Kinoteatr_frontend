import { CinemaFrame } from "@/components/public";

// Нақшаи боргирӣ ҷойи баннер ва постерҳоро пешакӣ нигоҳ медорад.
export default function Loading() {
  return <CinemaFrame><main className="wrap catalogue" aria-label="Loading cinema" aria-busy="true">
    <div className="skeleton loading-hero" />
    <div className="movie-grid">{[1, 2, 3, 4].map((id) => <div key={id} className="skeleton poster" />)}</div>
  </main></CinemaFrame>;
}
