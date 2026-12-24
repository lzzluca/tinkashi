import { characterName, type Character, type CharacterCreate } from "@ink/shared";
import { useNovelStore } from "../../store/useNovelStore";
import { useUIStore } from "../../store/useUIStore";
import RowList, { type RowKind } from "./RowList";

type CharacterDraft = Required<CharacterCreate>;

const CHARACTERS: RowKind<Character, CharacterDraft> = {
  what: "character",
  heading: "Characters",
  nouns: "characters",
  none: "No characters yet. Create the first one!",
  name: characterName,
  searched: (character) => [character.name, character.role, character.description],
  beside: (character) => character.role && <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{character.role}</p>,
  below: (character) =>
    character.description && (
      <p className="mt-2 text-sm leading-relaxed text-[var(--ink)] line-clamp-3">{character.description}</p>
    ),
  draft: (character) => ({ name: character.name, role: character.role, description: character.description }),
  blank: { name: "", role: "", description: "" },
  fields: (draft, typed, isNew) => (
    <>
      <input
        autoFocus={isNew}
        defaultValue={draft.name}
        onChange={(e) => typed({ name: e.target.value })}
        className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-sm font-medium text-[var(--ink)] outline-none"
        placeholder="Name"
        aria-label="Name"
      />
      <input
        defaultValue={draft.role}
        onChange={(e) => typed({ role: e.target.value })}
        className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-xs text-[var(--ink-muted)] outline-none"
        placeholder="Role (protagonist, antagonist, ...)"
        aria-label="Role"
      />
      <textarea
        defaultValue={draft.description}
        onChange={(e) => typed({ description: e.target.value })}
        className="min-h-0 w-full flex-1 resize-none rounded border border-[var(--hairline)] bg-[var(--field)] p-2 text-sm leading-relaxed text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
        placeholder="Character description..."
        aria-label="Description"
      />
    </>
  ),
};

export default function CharactersSection({ bookId }: { bookId: string }) {
  const characters = useNovelStore((s) => s.characters);
  const createCharacter = useNovelStore((s) => s.createCharacter);
  const updateCharacter = useNovelStore((s) => s.updateCharacter);
  const deleteCharacter = useNovelStore((s) => s.deleteCharacter);
  const reorderCharacters = useNovelStore((s) => s.reorderCharacters);
  const charactersView = useUIStore((s) => s.charactersView);
  const setCharactersView = useUIStore((s) => s.setCharactersView);

  return (
    <RowList
      kind={CHARACTERS}
      rows={characters}
      create={() => createCharacter(bookId)}
      save={(id, draft) => updateCharacter(bookId, id, draft)}
      remove={(id) => deleteCharacter(bookId, id)}
      reorder={(ids) => reorderCharacters(bookId, ids)}
      view={charactersView}
      onView={setCharactersView}
    />
  );
}
