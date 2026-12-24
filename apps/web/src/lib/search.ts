/** Lowercase, with the accents taken off: "Perché" and "perche" become the same text. */
export const fold = (text: string): string =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * True when every word of the query appears in at least one of the fields,
 * ignoring case and accents. An empty query matches everything.
 */
export function matchesQuery(query: string, fields: readonly string[]): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const folded = fields.map(fold);
  return words.every((word) => folded.some((field) => field.includes(word)));
}
