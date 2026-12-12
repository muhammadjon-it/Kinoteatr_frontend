"use client";

import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { CinemaFrame, CinemaState } from "@/components/public";

// Ҳангоми хатои шабака саҳифаро аз нав кушодан мумкин аст.
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <CinemaFrame><main className="wrap receipt"><CinemaState icon={<CircleAlert size={24} />} title="Could not load this page">
    <p>Check that the cinema server is running, then try again.</p>
    <button className="primary" onClick={reset}>Try again</button>
  </CinemaState><Link className="secondary-action" href="/">Back to movies</Link></main></CinemaFrame>;
}
