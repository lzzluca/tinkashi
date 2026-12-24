import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  date,
  uniqueIndex,
  index,
  pgEnum,
  jsonb,
  boolean,
  foreignKey,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import type { ModelMessage } from "ai";
import {
  CHAPTER_KINDS,
  FRAMEWORKS,
  SCENE_CATEGORIES,
  SCENE_STATUSES,
  type AgentUsage,
  type CardDecision,
  type Preferences,
} from "@ink/shared";

// ============================================================
// Database schema — Postgres, snake_case, SINGULAR table names.
// UUIDs generated in application code.
// Timestamps are timestamptz, returned as ISO strings.
// ============================================================

export const user = pgTable("user", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  // bcrypt hash; null for accounts that don't log in with email + password
  passwordHash: text("password_hash"),
  authProvider: text("auth_provider").notNull().default("email"),
  // Reserved for future OAuth
  externalProviderId: text("external_provider_id"),
  // How the user wants their prose written, in every book, in their own words
  // (docs/product/agent.md). Read by the writer and the reviewer.
  instructions: text("instructions").notNull().default(""),
  // The version a save of the instructions starts from (`Errors.stale`).
  instructionsUpdatedAt: timestamp("instructions_updated_at", { withTimezone: true, mode: "string" })
    .notNull()
    .defaultNow(),
  // Carried in every login token and compared on each request (`authenticate`):
  // a logout adds one, and every token signed before it is refused.
  tokenVersion: integer("token_version").notNull().default(0),
  // The ambience and reading choices (pitch 37), null until the first save: the web's defaults meanwhile.
  preferences: jsonb("preferences").$type<Preferences>(),
  // The Terms the account accepted when it registered (`TERMS_VERSION`) and when;
  // null for the accounts registered before the version was recorded.
  termsVersion: text("terms_version"),
  termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true, mode: "string" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .notNull()
    .defaultNow(),
});

export const book = pgTable(
  "book",
  {
    id: uuid("id").primaryKey(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => user.id),
    title: text("title").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    ownerIdx: index("book_owner_id_idx").on(table.ownerId),
  }),
);

// ---- Novel planning tables ----

export const frameworkEnum = pgEnum("framework", FRAMEWORKS);

export const sceneCategoryEnum = pgEnum("scene_category", SCENE_CATEGORIES);
export const sceneStatusEnum = pgEnum("scene_status", SCENE_STATUSES);
export const chapterKindEnum = pgEnum("chapter_kind", CHAPTER_KINDS);

export const novelMeta = pgTable(
  "novel_meta",
  {
    id: uuid("id").primaryKey(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => book.id, { onDelete: "cascade" })
      .unique(),
    plot: text("plot").notNull().default(""),
    // The user's instructions for the prose of this book; the account's are on `user`.
    instructions: text("instructions").notNull().default(""),
    framework: frameworkEnum("framework").notNull().default("none"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    bookIdx: index("novel_meta_book_id_idx").on(table.bookId),
  }),
);

export const character = pgTable(
  "character",
  {
    id: uuid("id").primaryKey(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => book.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    role: text("role").notNull().default(""),
    orderIndex: integer("order_index").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    // The version a save starts from (`Errors.stale`): moved by a save of the row's text, not by a reorder.
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    bookIdx: index("character_book_id_idx").on(table.bookId),
  }),
);

export const note = pgTable(
  "note",
  {
    id: uuid("id").primaryKey(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => book.id, { onDelete: "cascade" }),
    title: text("title").notNull().default(""),
    content: text("content").notNull().default(""),
    orderIndex: integer("order_index").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    // The version a save starts from (`Errors.stale`): moved by a save of the row's text, not by a reorder.
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    bookIdx: index("note_book_id_idx").on(table.bookId),
  }),
);

/**
 * A chapter of a book: its place among the book's chapters, its kind, the
 * title the user gave it. Its scenes point at it; it may have none
 * (docs/product/chapters.md).
 */
export const chapter = pgTable(
  "chapter",
  {
    id: uuid("id").primaryKey(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => book.id, { onDelete: "cascade" }),
    kind: chapterKindEnum("kind").notNull().default("chapter"),
    title: text("title"),
    orderIndex: integer("order_index").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    bookOrderIdx: uniqueIndex("chapter_book_order_idx").on(table.bookId, table.orderIndex),
    // The target of the scene's composite foreign key.
    idBookIdx: uniqueIndex("chapter_id_book_idx").on(table.id, table.bookId),
  }),
);

export const scene = pgTable(
  "scene",
  {
    id: uuid("id").primaryKey(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => book.id, { onDelete: "cascade" }),
    title: text("title").notNull().default(""),
    content: text("content").notNull().default(""),
    // One sentence on what happens, for the agent's index of the book: the
    // writer saves it with its text, prose from elsewhere gets one generated;
    // null until then, and again whenever the user changes the content.
    summary: text("summary"),
    category: sceneCategoryEnum("category").notNull().default("other"),
    // Beat label of the active framework, or null. Free text on purpose: the
    // valid values depend on novel_meta.framework, and a label left over from
    // a previous framework must survive to be reported as stale.
    beat: text("beat"),
    // An outline (what happens, in a few lines) or prose: set by Ink when it
    // outlines or writes, changed by the user on any scene. Rows from before
    // it were set by length, as the app told them apart then (150 words).
    outline: boolean("outline").notNull().default(true),
    // The narrative order is derived: the chapters in order, the scenes in
    // order inside each. A scene with no chapter is loose: the loose scenes
    // open the book, and `orderInChapter` is then the place among them.
    chapterId: uuid("chapter_id"),
    orderInChapter: integer("order_in_chapter").notNull(),
    chronologicalOrder: integer("chronological_order").notNull(),
    // The agent only ever inserts `proposed` scenes; an accept makes them part
    // of the book. `replaces` points at the accepted scene a proposal stands
    // in for; deleting that scene takes its proposals with it.
    status: sceneStatusEnum("status").notNull().default("accepted"),
    replaces: uuid("replaces").references((): AnyPgColumn => scene.id, {
      onDelete: "cascade",
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    bookIdx: index("scene_book_id_idx").on(table.bookId),
    // Full-text search over title and content, kept up to date by Postgres.
    // The `simple` configuration: the book's language is not known, so no
    // stemming — words as written, any language (see sceneSearchVector).
    // The search itself reads `scene.search`, the same vector stored with the
    // row by migration 0023, which is not declared here on purpose: declared,
    // every select of a scene would carry it. This index is no longer read by
    // the search; dropping it is a migration for the owner to approve.
    searchIdx: index("scene_search_idx").using(
      "gin",
      sql`to_tsvector('simple', ${table.title} || ' ' || ${table.content})`,
    ),
    // With the book: a scene cannot be in a chapter of another book, whatever
    // a service does. No action on delete: checked at the end of the statement,
    // so a book's delete cascades to both tables, and a chapter cannot be
    // deleted from under its scenes.
    chapterFk: foreignKey({
      columns: [table.chapterId, table.bookId],
      foreignColumns: [chapter.id, chapter.bookId],
    }),
    // Two, because a unique index holds null chapters to be distinct.
    chapterOrderIdx: uniqueIndex("scene_chapter_order_idx")
      .on(table.chapterId, table.orderInChapter)
      .where(sql`chapter_id is not null`),
    looseOrderIdx: uniqueIndex("scene_loose_order_idx")
      .on(table.bookId, table.orderInChapter)
      .where(sql`chapter_id is null`),
  }),
);

// ---- Chat ----

/**
 * One completed turn of the chat with the agent, per book (a book has one
 * user). `messages` holds the turn as the model saw it — the user's message
 * and the SDK's response messages, tool calls and results included — so the
 * next turn's history and the transcript the user reads come from the same
 * rows. A turn that fails or is stopped is never saved.
 */
export const chatTurn = pgTable(
  "chat_turn",
  {
    id: uuid("id").primaryKey(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => book.id, { onDelete: "cascade" }),
    messages: jsonb("messages").$type<ModelMessage[]>().notNull(),
    usage: jsonb("usage").$type<AgentUsage>().notNull(),
    // The reply hit the output cap and stops mid-sentence.
    truncated: boolean("truncated").notNull().default(false),
    // What the user did with each card of the turn, by tool call id; a card
    // not listed is still waiting.
    decisions: jsonb("decisions").$type<Record<string, CardDecision>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    bookIdx: index("chat_turn_book_id_idx").on(table.bookId),
  }),
);

// ---- The log of LLM calls ----

/** Who is speaking to the provider: the reviewer and the summary run on the writer's model. */
export const llmRoleEnum = pgEnum("llm_role", ["chat", "writer", "reviewer", "summary"]);

/**
 * One call to a provider, as sent and as answered, kept 30 days for debugging
 * what a tester reports (`docs/codebase/architecture.md`). `turnId` is the id of
 * the chat turn that caused the call — the `chat_turn` row when the turn
 * completed, no row at all when it failed or was stopped, hence no foreign
 * key. The API key is not a column and is stripped from `error`. The rows hold
 * the user's novel: they go with the user and with the book.
 */
export const llmCall = pgTable(
  "llm_call",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    bookId: uuid("book_id")
      .notNull()
      .references(() => book.id, { onDelete: "cascade" }),
    turnId: uuid("turn_id").notNull(),
    role: llmRoleEnum("role").notNull(),
    provider: text("provider").notNull(),
    model: text("model").notNull(),
    system: text("system").notNull(),
    // The request's messages as the provider received them, the system prompt aside.
    messages: jsonb("messages").$type<unknown[]>().notNull(),
    responseText: text("response_text").notNull(),
    toolCalls: jsonb("tool_calls").$type<{ toolName: string; input: string }[]>().notNull(),
    inputTokens: integer("input_tokens"),
    // Of the input, what the provider read from its prompt cache, as it reports it.
    cachedInputTokens: integer("cached_input_tokens"),
    outputTokens: integer("output_tokens"),
    durationMs: integer("duration_ms").notNull(),
    // Set when the call failed or was stopped; what had arrived until then is kept.
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    turnIdx: index("llm_call_turn_id_idx").on(table.turnId),
    createdIdx: index("llm_call_created_at_idx").on(table.createdAt),
  }),
);

// API-facing row shapes live in @ink/shared; services declare those
// as return types so any drift from these tables fails typecheck.
export type User = typeof user.$inferSelect;

/**
 * The provider key a user runs Ink on, and the models they picked
 * (docs/codebase/architecture.md): one per user. In a table of its own so that no
 * query on `user` carries the key along. `keySealed` is AES-256-GCM under the
 * server's master key with the user id as authenticated data
 * (`lib/secret-box.ts`); the last 4 characters are kept in clear to show
 * which key is saved.
 */
export const modelSettings = pgTable("model_settings", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  chatModel: text("chat_model").notNull(),
  // Null: the writer uses the chat's model.
  writerModel: text("writer_model"),
  keySealed: text("key_sealed").notNull(),
  keyLast4: text("key_last4").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .notNull()
    .defaultNow(),
});

/**
 * What an account has used of its trial on the owner's key
 * (docs/product/inventory.md, "Agent"). A count of its own: the call log is pruned and
 * goes with a book, and a count read from it would shrink. No row: nothing
 * used yet.
 */
export const trial = pgTable("trial", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  // Input and output tokens together, of every call made on the trial's key.
  tokensUsed: integer("tokens_used").notNull().default(0),
  // The account saved a key of its own: the trial is over, whatever is left of it.
  ended: boolean("ended").notNull().default(false),
});

/**
 * What the trial spent in one day (UTC), all accounts together: the count its
 * daily ceiling is checked against. A count of its own and nobody's row: the
 * `trial` rows go with their accounts, and deleting an account must not give
 * the day its tokens back.
 */
export const trialDay = pgTable("trial_day", {
  day: date("day", { mode: "string" }).primaryKey(),
  // Input and output tokens together, of every call made on the trial's key that day.
  tokensUsed: integer("tokens_used").notNull().default(0),
});
