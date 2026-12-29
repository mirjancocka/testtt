import menu from './menu.json';
import { site } from './site';

/* Alles, was für Lieferung und Abholung gilt. Seite, Kasse und Server lesen dieselben Werte.
   Achtung: Gebiet, Kosten, Mindestwert, Zeiten und Zahlung sind Beispielwerte, bis der Inhaber sie bestätigt. */
export const lieferung = {
  zones: [{ plz: '22880', ort: 'Wedel', fee: 250, min: 2000 }], // Cent
  // 0 = Sonntag … 6 = Samstag; null = keine Bestellungen
  hours: [['12:00', '22:00'], ['12:00', '22:00'], null, ['12:00', '22:00'], ['12:00', '22:00'], ['12:00', '22:00'], ['12:00', '22:00']] as ([string, string] | null)[],
  lead: 45, // Minuten bis zur frühesten Wunschzeit
  step: 15, // Abstand der Wunschzeiten in Minuten
  perSlot: 4, // Bestellungen je Wunschzeit
  days: 7, // so viele Tage im Voraus
  pay: [{ id: 'bar', label: 'Bar' }, { id: 'karte', label: 'Karte' }],
};

export const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'e').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/^pizza-/, '');
export const cents = (p: string) => Math.round(parseFloat(p.replace(',', '.')) * 100);
export const euro = (c: number) => (c / 100).toFixed(2).replace('.', ',') + ' €';

const pick = (id: string, names?: string[]) => menu.sections.find((s) => s.id === id)!.items.filter((i) => !names || names.includes(i.name));
const row = (cat: string) => (i: { name: string; de: string; price: string; allergens: string }) => ({ id: slug(i.name), cat, name: i.name, de: i.de, allergens: i.allergens, cents: cents(i.price) });

export const pizzas = pick('pizza').map(row('pizza'));
export const dazu = [...pick('insalate', ['Rucola e Parmigiano']), ...pick('dolci', ['Hausgemachtes Tiramisù', 'Panna Cotta', 'Hausgemachter Cheesecake'])].map(row('dazu'));
export const karte = { items: [...pizzas, ...dazu], ...lieferung, phone: site.phone, phoneHref: site.phoneHref };
