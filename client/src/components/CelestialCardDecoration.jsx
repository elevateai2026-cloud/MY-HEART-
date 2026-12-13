export default function CelestialCardDecoration() {
  return <div className="moni-card-decoration" aria-hidden="true">
    {["tl","tr","bl","br"].map(corner=><svg key={corner} className={`moni-card-corner moni-corner-${corner}`} viewBox="0 0 52 52" fill="none">
      <path d="M2 48V22A20 20 0 0 1 22 2h26M5 38V23A18 18 0 0 1 23 5h15M4 29C11 19 18 13 31 5M6 24C16 6 23 16 15 20c-4 2-7-4-3-7C18 8 23 9 28 7M7 32c8-13 16-8 21-22M13 20c11-2 14-7 20-12M8 37c0-8 5-13 12-14M31 6l3 3 3-3" stroke="currentColor" strokeWidth=".85" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12.5" cy="12.5" r="1.6" fill="currentColor"/>
    </svg>)}
    <svg className="moni-card-watermark" viewBox="0 0 152 72" fill="none">
      <ellipse cx="79" cy="37" rx="66" ry="20" transform="rotate(19 79 37)" />
      <ellipse cx="79" cy="37" rx="57" ry="14" transform="rotate(-13 79 37)" />
      <circle cx="91" cy="25" r="2.5" /><circle cx="39" cy="46" r="1.7" />
    </svg>
  </div>;
}

export function CelestialCompass() {
  return <svg className="moni-card-compass" aria-hidden="true" viewBox="0 0 72 72" fill="none">
    <circle cx="36" cy="36" r="26" stroke="currentColor" strokeWidth=".65" strokeDasharray="1 3" />
    <circle cx="36" cy="36" r="21.5" stroke="currentColor" strokeWidth=".5" />
    <path d="M36 1v12m0 46v12M1 36h12m46 0h12M15 15l7 7m28 28 7 7M15 57l7-7m28-28 7-7" stroke="currentColor" strokeWidth=".75" />
    <path d="m36 9 4.7 22.3L56 16l-13.9 17L65 36l-22.9 3L56 56 40.7 41 36 64l-3.6-23L16 56l14.5-17L7 36l23.5-3L16 16l16.4 15.3L36 9Z" fill="currentColor" fillOpacity=".85" />
    <circle cx="36" cy="36" r="3.1" fill="#fff4cd" />
  </svg>;
}
