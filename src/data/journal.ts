import posts from './posts.json';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/journal/*', { eager: true });
export const journal = posts.map((p) => ({ ...p, photo: p.image ? files['../assets/journal/' + p.image]?.default : undefined }));
export const when = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
