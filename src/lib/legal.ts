/**
 * Service providers named in the privacy policy. Adjust this list if you deploy
 * on a different stack (see docs/DEPLOYMENT.md). Entries are shown only when the
 * related feature is configured where noted.
 */
export const PROVIDERS = {
  hosting: {
    name: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA",
    note: "Die Website wird in der EU-Region Frankfurt ausgeliefert. Grundlage der Übermittlung in die USA ist das EU-US Data Privacy Framework sowie Standardvertragsklauseln.",
  },
  database: {
    name: "Supabase Inc., 970 Toa Payoh North #07-04, Singapore 318992",
    note: "Die Datenbank wird in einem Rechenzentrum in Frankfurt am Main (EU) betrieben.",
  },
  email: {
    name: "Resend (Plus Five Five, Inc.), 2261 Market Street #5039, San Francisco, CA 94114, USA",
    note: "Grundlage der Übermittlung in die USA sind Standardvertragsklauseln bzw. das EU-US Data Privacy Framework.",
  },
  payments: {
    name: "Stripe Payments Europe, Ltd., 1 Grand Canal Street Lower, Grand Canal Dock, Dublin, D02 H210, Irland",
  },
  supervisoryAuthority:
    "Unabhängiges Landeszentrum für Datenschutz Schleswig-Holstein (ULD), Holstenstraße 98, 24103 Kiel",
  lastUpdated: "Dezember 2026",
};
