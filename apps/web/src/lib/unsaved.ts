/**
 * What the user typed and the server does not have yet, by the field that
 * holds it. While anything is here the book is not loaded again when the tab
 * comes back to the foreground: a reload would put the saved text over it.
 */
const fields = new Set<string>();

export const unsaved = {
  mark: (field: string): void => void fields.add(field),
  clear: (field: string): void => void fields.delete(field),
  any: (): boolean => fields.size > 0,
  has: (field: string): boolean => fields.has(field),
  /** Whether any field of the row with this id holds unsaved text: a field's name ends with its row's id (`note:<id>`, `card:<id>`, `plot:<book id>`). */
  holds: (id: string): boolean => [...fields].some((field) => field.endsWith(`:${id}`)),
};
