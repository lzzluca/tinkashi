import type { ModelMessage } from "ai";
import type { AgentUsage, CardDecision, ChapterRow, Character, Framework, Note, NovelMeta, Scene, SceneMove, SceneProposalInput, SceneSearchHit } from "@ink/shared";
import type { BookSnapshot, Timeline } from "./book-snapshot.js";

/** What the writer saves into a proposal when it is done. */
export interface ProposalText {
  title: string;
  content: string;
  summary: string | null;
  /** Whether the text is an outline or prose: the chat says which it asked for. */
  outline: boolean;
}

/**
 * What Ink reads and writes of one book. The host builds it for one user and
 * one book it has checked the user owns: no call names a book, and a scene id
 * that is not of that book is not found.
 */
export interface BookStore {
  /** The whole book as it stands now, every scene with its text, in narrative order. */
  snapshot(): Promise<BookSnapshot>;
  /** The chapters and the scenes in narrative order, without any scene's text. */
  timeline(): Promise<Timeline>;
  /** Every scene with its text, in narrative order: what a `scenes` event carries. */
  scenes(): Promise<Scene[]>;
  /** The scenes where the words of `query` appear, best match first. */
  searchScenes(query: string): Promise<SceneSearchHit[]>;
  /** Inserts proposals, in the order given, and returns them. */
  proposeScenes(drafts: SceneProposalInput[]): Promise<Scene[]>;
  /** Saves the writer's text into a proposal. A scene that is not a proposal is not found, and is left as it was. */
  writeProposal(sceneId: string, text: ProposalText): Promise<Scene>;
  /** Saves a scene's summary and nothing else of it. */
  saveSummary(sceneId: string, summary: string): Promise<Scene>;
  /** Removes a proposal. A scene that is not a proposal, or not there, is left alone: no error. */
  deleteProposal(sceneId: string): Promise<void>;
  /**
   * Moves a scene in the narrative order, as the user's own move does: into a chapter (or among the loose
   * scenes), right after a scene of that group, or first. Not a proposal, like the move of a chapter below: no text changes.
   */
  moveScene(sceneId: string, to: SceneMove): Promise<void>;
  /**
   * Moves chapters, as the user's own move does: `ids` is every chapter of the book in its new order. Their
   * scenes go with them. Returns the chapters as they are now, in order.
   */
  reorderChapters(ids: string[]): Promise<ChapterRow[]>;
  /**
   * Chooses the book's framework, or none, as the user's own choice in the app does. Not a proposal: no text
   * changes, and a scene keeps the beat it carries. A book with no planning data yet gets its row.
   */
  setFramework(framework: Framework): Promise<NovelMeta>;
  /**
   * What Ink saves by itself (pitch 32), each made on the text as it is saved at that instant, so that no save of
   * the user's is lost. A line into the book's instructions, under Ink's heading with the day's date. A 400 when
   * the instructions would pass their limit. A book with no planning data yet gets its row.
   */
  addInstruction(line: string): Promise<NovelMeta>;
  /** A text into the plot, under Ink's heading with the day's date. A book with no planning data yet gets its row. */
  addPlotText(text: string): Promise<NovelMeta>;
  /** A line into a character's description, under Ink's heading with the day's date. A character that is not of the book is not found. */
  addCharacterLine(characterId: string, line: string): Promise<Character>;
  /** A text into a note, under Ink's heading with the day's date. A note that is not of the book is not found. */
  addNoteText(noteId: string, text: string): Promise<Note>;
  /** A new character, last in the list, with the description given as it is. */
  createCharacter(data: Pick<Character, "name" | "description">): Promise<Character>;
  /** A new note, last in the list, with the content given as it is. */
  createNote(data: Pick<Note, "title" | "content">): Promise<Note>;
}

/** A turn that ended, as it is saved. */
export interface CompletedTurn {
  id: string;
  /** The user's message and the model's answer to it, tool calls and results included. */
  messages: ModelMessage[];
  usage: AgentUsage;
  truncated: boolean;
}

/** A turn read back: its messages as they were saved, and what the user did with its cards since, by tool call id. */
export interface RecentTurn {
  messages: ModelMessage[];
  decisions: Record<string, CardDecision>;
}

/** The chat of one book. */
export interface ChatHistory {
  /** The last `turns` completed turns, oldest first. */
  recentTurns(turns: number): Promise<RecentTurn[]>;
  /** Saves a completed turn. It has returned before the turn's `done` event is sent. */
  save(turn: CompletedTurn): Promise<void>;
}
