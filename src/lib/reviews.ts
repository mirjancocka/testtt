/*
 * Customer reviews shown on service pages.
 * Only add real reviews, copied word for word from their source (e.g. Google), with the
 * reviewer's name as it appears there. The section stays hidden while this list is empty.
 */
export type Review = { text: string; name: string; context?: string; source: "Google" | "E-Mail" | "Facebook" };

export const REVIEWS: Review[] = [];

/** Overall rating as shown on the source, e.g. { value: 4.8, count: 120, source: "Google" } – null hides it. */
export const RATING: { value: number; count: number; source: string } | null = null;
