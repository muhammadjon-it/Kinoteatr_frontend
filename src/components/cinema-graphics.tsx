// Нишони плёнка барои сарлавҳа ва поёни саҳифа.
export function CinemaMark() {
  return <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <rect x="2" y="5" width="32" height="26" rx="5" fill="currentColor" />
    <path d="M13 11v14m0-7 11-7m-11 7 11 7" stroke="#171411" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6 11h2m-2 7h2m-2 7h2m20-14h2m-2 7h2m-2 7h2" stroke="#171411" strokeWidth="1.5" strokeLinecap="round" />
  </svg>;
}

// Шакли экран самти қаторҳои пешро нишон медиҳад.
export function CinemaScreen() {
  return <svg viewBox="0 0 420 38" aria-hidden="true">
    <path d="M6 12Q210-7 414 12L400 34Q210 18 20 34Z" fill="currentColor" opacity=".10" />
    <path d="M6 12Q210-7 414 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
  </svg>;
}

export function CinemaSeat({ crossed = false }: { crossed?: boolean }) {
  return <svg viewBox="0 0 28 26" fill="none" aria-hidden="true">
    <path d="M6 14V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6" fill="currentColor" fillOpacity=".28" stroke="currentColor" strokeWidth="1.4" />
    <path d="M6 12a2 2 0 1 0-4 0v6a3 3 0 0 0 3 3h18a3 3 0 0 0 3-3v-6a2 2 0 1 0-4 0v4H6v-4Z" fill="currentColor" fillOpacity=".60" stroke="currentColor" strokeWidth="1.4" />
    <path d="M6 21v2m16-2v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    {crossed && <path d="m11 8 6 6m0-6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
  </svg>;
}

// Нимдоираҳои SVG ва хати канда қисми ҷудошавандаи билетро месозанд.
export function TicketDivider() {
  return <div className="ticket-divider" aria-hidden="true">
    <svg className="notch-left" viewBox="0 0 12 24"><path d="M0 0a12 12 0 0 1 0 24Z" fill="currentColor" /></svg>
    <span />
    <svg className="notch-right" viewBox="0 0 12 24"><path d="M12 0a12 12 0 0 0 0 24Z" fill="currentColor" /></svg>
  </div>;
}

export function BookingCheck() {
  return <svg className="booking-check" viewBox="0 0 56 56" fill="none" aria-hidden="true">
    <circle cx="28" cy="28" r="25" fill="currentColor" fillOpacity=".10" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.5" />
    <path pathLength="1" d="m17 28 7 7 15-15" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
  </svg>;
}
