import { karte } from '../../data/lieferung';
// Preise und Regeln für den Server (api.php rechnet immer selbst)
export const GET = () => new Response(JSON.stringify(karte), { headers: { 'Content-Type': 'application/json' } });
