import { pizzas } from '../../data/lieferung';
import { pizza } from '../../lib/pizza';
export const getStaticPaths = () => pizzas.map((p) => ({ params: { id: p.id } }));
export const GET = ({ params }: { params: { id: string } }) => new Response(pizza(params.id), { headers: { 'Content-Type': 'image/svg+xml' } });
