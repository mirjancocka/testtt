// Zentrale Stammdaten. Änderungen hier wirken auf allen Seiten.
export const site = {
  name: 'Al Sole',
  url: 'https://alsole.de',
  street: 'Strandbaddamm 3',
  zip: '22880',
  city: 'Wedel',
  phone: '04103 9238406',
  phoneHref: 'tel:+4941039238406',
  email: 'info@alsole.de',
  booking: 'https://alsole.resos.com/booking',
  catering: 'https://www.alsolecatering.de/',
  instagram: 'https://www.instagram.com/al_sole_wedel/',
  route: 'https://www.google.com/maps/dir/?api=1&destination=Al+Sole%2C+Strandbaddamm+3%2C+22880+Wedel',
};

// ACHTUNG: Die alte Website nennt zwei verschiedene Zeiten. Übernommen sind die
// Zeiten aus dem Seitenfuß (jede Seite); die Kontaktseite nannte täglich ab 12:00.
// day: 0 = Sonntag … 6 = Samstag
export const hours: { label: string; days: number[]; open: string | null; close: string | null }[] = [
  { label: 'Montag', days: [1], open: '15:00', close: '23:00' },
  { label: 'Dienstag', days: [2], open: null, close: null },
  { label: 'Mittwoch bis Freitag', days: [3, 4, 5], open: '15:00', close: '23:00' },
  { label: 'Samstag und Sonntag', days: [6, 0], open: '13:00', close: '23:00' },
];

export const nav = [
  { href: '/speisekarte/', label: 'Speisekarte' },
  { href: '/kaffee-kuchen-in-wedel/', label: 'Kaffee & Kuchen' },
  { href: '/catering-service-wedel/', label: 'Catering' },
  { href: '/gallery/', label: 'Galerie' },
  { href: '/contact/', label: 'Kontakt' },
];
