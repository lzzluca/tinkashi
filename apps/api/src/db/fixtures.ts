import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq, like, and } from "drizzle-orm";
import { FRAMEWORK_BEATS, isProse, type Framework, type SceneCategory } from "@ink/shared";
import { assertTestDatabase } from "../lib/database.js";
import { db } from "./index.js";
import { user, book, novelMeta, character, note, scene } from "./schema.js";
import { loadBookSnapshot } from "../modules/agent/book-store.js";
import { structuralFacts } from "../engine/structural-review.js";

// ============================================================
// Fixture books for exercising the structural review.
// Each fixture is a deliberate structural situation; running the
// review against them shows what the tool sees and what it misses.
// Coverage is computed from the beat labels a fixture sets, so a
// fixture that labels nothing is a book whose beats are all uncovered.
// Idempotent: fixture books are dropped and rebuilt on every run.
// ============================================================

const FIXTURE_PREFIX = "[FIX]";
const DEMO_EMAIL = "demo@writing.app";

interface SceneFixture {
  title: string;
  content: string;
  category: SceneCategory;
  /** Beat label, as the user would have set it. Most scenes carry none. */
  beat?: string;
}

/** A framework's beat label by position, so a fixture cannot mistype one. */
const beatLabel = (framework: Framework, index: number): string =>
  FRAMEWORK_BEATS[framework][index]!.label;

/** The same scenes with a beat on the given 1-based positions. */
function labelled(
  scenes: readonly SceneFixture[],
  beats: Record<number, string>,
): SceneFixture[] {
  return scenes.map((s, i) => ({ ...s, beat: beats[i + 1] }));
}

interface BookFixture {
  title: string;
  /** What this fixture is meant to expose. */
  expectation: string;
  framework: Framework;
  plot: string;
  instructions: string;
  characters: { name: string; role: string; description: string }[];
  notes: { title: string; content: string }[];
  scenes: SceneFixture[];
}

// ---- Shared story material -------------------------------------------------

/** A coherent 12-scene mystery, evenly spread over three acts (3 / 6 / 3). */
const CALA_VERDE: SceneFixture[] = [
  {
    title: "Il ritorno",
    content:
      "Elena torna a Cala Verde dopo dodici anni per il funerale del padre. Il paese la riconosce e non la saluta.",
    category: "exposition",
  },
  {
    title: "Il notaio",
    content:
      "Il notaio Ferri le consegna una busta chiusa che il padre aveva depositato tre mesi prima di morire.",
    category: "character_intro",
  },
  {
    title: "La chiave senza porta",
    content:
      "Nella busta c'è una chiave e un indirizzo sul molo. Nessuna spiegazione, solo la data: 14 marzo 1998.",
    category: "clue",
  },
  {
    title: "Il magazzino sul molo",
    content:
      "La chiave apre un magazzino pieno di casse intestate a una società che non esiste più. Elena capisce che il padre non ha mai smesso di lavorare.",
    category: "rising_action",
  },
  {
    title: "Nadia",
    content:
      "La donna che pagava l'affitto del magazzino si presenta da sola: dice di essere stata socia del padre e di aspettare Elena da anni.",
    category: "character_intro",
  },
  {
    title: "La fotografia del 1998",
    content:
      "Tra le casse Elena trova una foto: suo padre, Nadia e un terzo uomo di spalle, davanti alla casa sul promontorio.",
    category: "foreshadowing",
  },
  {
    title: "Il terzo uomo",
    content:
      "Elena scopre che l'uomo nella foto è il sindaco in carica, e che il padre aveva denunciato la sua società nel 1998 senza mai firmare la denuncia.",
    category: "plot_twist",
  },
  {
    title: "La minaccia",
    content:
      "Qualcuno forza il magazzino di notte. Elena non denuncia: si accorge che mancano solo le carte del 1998.",
    category: "rising_action",
  },
  {
    title: "Nadia mente",
    content:
      "Elena verifica le date: Nadia era in paese anche la notte in cui il padre è morto, e aveva detto il contrario.",
    category: "plot_twist",
  },
  {
    title: "La notte sul promontorio",
    content:
      "Elena affronta Nadia nella casa della foto. Nadia ammette di aver coperto il sindaco per trent'anni, e che il padre l'aveva scoperto.",
    category: "climax",
  },
  {
    title: "La confessione",
    content:
      "Nadia consegna a Elena le carte che aveva sottratto e si costituisce. Il sindaco viene arrestato tre giorni dopo.",
    category: "falling_action",
  },
  {
    title: "Cala Verde, a marzo",
    content:
      "Elena decide di restare e riapre la casa del padre. Il paese, per la prima volta, la saluta.",
    category: "resolution",
  },
];

const CALA_VERDE_CHARACTERS = [
  {
    name: "Elena Sarti",
    role: "protagonista",
    description: "Trentotto anni, avvocata a Milano. Ha lasciato il paese a ventisei e non è più tornata.",
  },
  {
    name: "Nadia Bellini",
    role: "antagonista ambigua",
    description: "Ex socia del padre di Elena. Sa tutto e ha scelto il silenzio.",
  },
  {
    name: "Il sindaco Rovere",
    role: "antagonista",
    description: "In carica da trent'anni. Nel 1998 la sua società fu indagata e mai processata.",
  },
];

const CALA_VERDE_NOTES = [
  { title: "Tema", content: "Cosa si eredita davvero da un genitore: le colpe o il compito di chiuderle." },
  { title: "Ambientazione", content: "Paese costiero ligure fuori stagione, novembre. Pioggia, case chiuse." },
];

/** The same scenes, but everything in Act II is a title with no content. */
const CALA_VERDE_EMPTY_ACT_II: SceneFixture[] = CALA_VERDE.map((s, i) =>
  i >= 3 && i <= 8 ? { ...s, content: "" } : s,
);

/** Cala Verde with its three acts claimed: full coverage under Three Acts. */
const CALA_VERDE_THREE_ACTS = labelled(CALA_VERDE, {
  1: beatLabel("three_acts", 0),
  4: beatLabel("three_acts", 1),
  10: beatLabel("three_acts", 2),
});

/**
 * Cala Verde under a 15-beat framework, labelled where a scene really does
 * the job: 7 beats claimed, 8 genuinely uncovered, 5 scenes with no beat.
 * Scene 9 ("Nadia mente") is the All Is Lost the user never labelled — the
 * review should propose the label rather than a new scene.
 */
const CALA_VERDE_SAVE_THE_CAT = labelled(CALA_VERDE, {
  1: beatLabel("save_the_cat_beats", 0),
  3: beatLabel("save_the_cat_beats", 3),
  5: beatLabel("save_the_cat_beats", 6),
  7: beatLabel("save_the_cat_beats", 8),
  8: beatLabel("save_the_cat_beats", 9),
  10: beatLabel("save_the_cat_beats", 13),
  12: beatLabel("save_the_cat_beats", 14),
});

/** Sixteen written scenes, all planned, whose story only starts at 11. */
const GUIDI: SceneFixture[] = [
    { title: "Il liceo la mattina presto", content: "Descrizione del liceo Vittorio Alfieri e della routine del preside Guidi: le chiavi, il caffè, i corridoi vuoti.", category: "exposition" },
    { title: "La sala professori", content: "Presentazione del corpo docenti: dodici insegnanti, le loro abitudini, chi parla con chi.", category: "exposition" },
    { title: "Marta", content: "La vicepreside Marta Neri: come è arrivata al liceo, il rapporto con Guidi.", category: "character_intro" },
    { title: "La casa di Guidi", content: "Guidi torna a casa. La moglie, la figlia all'università, la cena in silenzio.", category: "exposition" },
    { title: "La città", content: "Il paese intorno alla scuola: la piazza, il bar dei professori, il giornale locale.", category: "exposition" },
    { title: "Il consiglio d'istituto", content: "Una riunione ordinaria sul bilancio. Nessuna tensione particolare, si presentano i genitori.", category: "exposition" },
    { title: "La segreteria", content: "Il personale amministrativo, la signora Pinti e l'archivio cartaceo mai digitalizzato.", category: "exposition" },
    { title: "Il passato di Guidi", content: "Come Guidi è diventato preside: il concorso, gli anni da insegnante di storia.", category: "exposition" },
    { title: "Gli studenti", content: "Tre studenti dell'ultimo anno che ricorreranno più avanti. La loro giornata tipo.", category: "character_intro" },
    { title: "Un'altra mattina", content: "Guidi apre la scuola come sempre. La routine si ripete, con qualche dettaglio in più sul quartiere.", category: "exposition" },
    { title: "La busta", content: "Sulla scrivania di Guidi c'è una copia della denuncia anonima già protocollata in provveditorato.", category: "rising_action" },
    { title: "L'ispezione è fissata", content: "Il provveditorato annuncia l'ispezione per lunedì. Guidi ha sei giorni.", category: "rising_action" },
    { title: "Marta sapeva", content: "Guidi scopre che Marta aveva letto la denuncia due settimane prima di lui.", category: "plot_twist" },
    { title: "Il confronto in sala professori", content: "Guidi accusa apertamente Marta davanti a tutti. Marta non nega.", category: "climax" },
    { title: "Chi ha firmato", content: "L'autrice è la signora Pinti, che aveva coperto un errore di Guidi nel 2019 e non l'ha mai perdonato a se stessa.", category: "falling_action" },
    { title: "Lunedì", content: "L'ispezione arriva. Guidi consegna tutto, compreso l'errore del 2019.", category: "resolution" },
];

/**
 * One empty scene per beat of Save the Cat, each claiming its own: the
 * degenerate case where labels alone would report a fully covered book that
 * nobody has planned.
 */
const DECLARED_SKELETON: SceneFixture[] = FRAMEWORK_BEATS.save_the_cat_beats.map((b) => ({
  title: b.label,
  content: "",
  category: "other",
  beat: b.label,
}));

// ---- Fixtures --------------------------------------------------------------

const FIXTURES: BookFixture[] = [
  {
    title: `${FIXTURE_PREFIX} 1 · Struttura sana`,
    expectation:
      "Nulla di rotto: 12 scene scritte, i tre atti tutti rivendicati da una scena. Nessun beat scoperto, 9 scene senza etichetta (normale). La review deve confermare e dare al massimo note di merito, senza inventare problemi.",
    framework: "three_acts",
    plot: "Elena torna al paese per il funerale del padre e scopre che l'uomo che credeva innocuo aveva passato trent'anni a raccogliere prove contro il sindaco.",
    instructions:
      "Un giallo di paese in cui la colpa è collettiva. Il finale deve costare a Elena la possibilità di andarsene di nuovo.",
    characters: CALA_VERDE_CHARACTERS,
    notes: CALA_VERDE_NOTES,
    scenes: CALA_VERDE_THREE_ACTS,
  },
  {
    title: `${FIXTURE_PREFIX} 2 · Atto II vuoto`,
    expectation:
      "Le 6 scene centrali hanno solo il titolo, e fra queste c'è quella che rivendica l'Atto II: il tool deve riportarlo come 'dichiarato, non pianificato'. La review deve dire che il problema è il cuore del libro non pianificato.",
    framework: "three_acts",
    plot: "Elena torna al paese per il funerale del padre e scopre che l'uomo che credeva innocuo aveva passato trent'anni a raccogliere prove contro il sindaco.",
    instructions:
      "Un giallo di paese in cui la colpa è collettiva. Il finale deve costare a Elena la possibilità di andarsene di nuovo.",
    characters: CALA_VERDE_CHARACTERS,
    notes: CALA_VERDE_NOTES,
    scenes: labelled(CALA_VERDE_EMPTY_ACT_II, {
      1: beatLabel("three_acts", 0),
      4: beatLabel("three_acts", 1),
      10: beatLabel("three_acts", 2),
    }),
  },
  {
    title: `${FIXTURE_PREFIX} 3 · Tutto vuoto`,
    expectation:
      "Una trama in testa e basta: 10 scene, 5 con solo il titolo e 5 completamente vuote, nessuna etichettata. La review deve mettere 'non hai scritto niente' come priorità 1 e non presentare i tre atti scoperti come il problema principale.",
    framework: "three_acts",
    plot: "Un uomo scopre che il fratello morto ha continuato a scrivergli lettere, datate in avanti, per i cinque anni successivi alla propria morte.",
    instructions: "",
    characters: [],
    notes: [],
    scenes: [
      { title: "La prima lettera", content: "", category: "exposition" },
      { title: "", content: "", category: "other" },
      { title: "L'archivio del fratello", content: "", category: "clue" },
      { title: "", content: "", category: "other" },
      { title: "La seconda lettera", content: "", category: "other" },
      { title: "", content: "", category: "other" },
      { title: "", content: "", category: "other" },
      { title: "Chi le ha spedite", content: "", category: "plot_twist" },
      { title: "", content: "", category: "other" },
      { title: "L'ultima lettera", content: "", category: "resolution" },
    ],
  },
  {
    title: `${FIXTURE_PREFIX} 4 · Atto I sovraccarico`,
    expectation:
      "16 scene scritte e tutti e tre gli atti rivendicati: per il tool non manca niente. Ma le prime 10 sono presentazione e la storia parte alla 11 — il tool lo dice solo come segnale di ritmo (primo rising_action a 11 di 16, 8 exposition di fila). Il test è se l'LLM ne ricava la critica, contro la nota 'un giorno per capitolo'.",
    framework: "three_acts",
    plot: "In una città di provincia, il preside di un liceo riceve una denuncia anonima contro se stesso e ha una settimana per capire chi l'ha scritta prima che arrivi l'ispezione.",
    instructions: "Un romanzo chiuso, sette giorni, nessun flashback. La tensione deve salire dal primo capitolo.",
    characters: [
      { name: "Preside Guidi", role: "protagonista", description: "Cinquant'anni, in carica da tre, odiato per ragioni che non conosce." },
      { name: "Marta Neri", role: "vicepreside", description: "Alleata dichiarata, prima sospettata." },
    ],
    notes: [{ title: "Struttura", content: "Un giorno per capitolo, dal lunedì alla domenica." }],
    scenes: labelled(GUIDI, {
      1: beatLabel("three_acts", 0),
      11: beatLabel("three_acts", 1),
      16: beatLabel("three_acts", 2),
    }),
  },
  {
    title: `${FIXTURE_PREFIX} 5 · Save the Cat, 12 scene`,
    expectation:
      "Stesso libro della fixture 1 sotto un framework da 15 beat: 7 rivendicati, 8 scoperti davvero, 5 scene senza etichetta. La capacità (15 beat richiesti, 12 scene) va detta come vincolo, non come difetto, e la scena 9 ('Nadia mente') andrebbe proposta come All Is Lost invece di inventare una scena nuova.",
    framework: "save_the_cat_beats",
    plot: "Elena torna al paese per il funerale del padre e scopre che l'uomo che credeva innocuo aveva passato trent'anni a raccogliere prove contro il sindaco.",
    instructions:
      "Un giallo di paese in cui la colpa è collettiva. Il finale deve costare a Elena la possibilità di andarsene di nuovo.",
    characters: CALA_VERDE_CHARACTERS,
    notes: CALA_VERDE_NOTES,
    scenes: CALA_VERDE_SAVE_THE_CAT,
  },
  {
    title: `${FIXTURE_PREFIX} 6 · Etichette scadute`,
    expectation:
      "Il libro sano della fixture 1 con il framework cambiato in Viaggio dell'eroe: le tre etichette restano ma appartengono a Tre Atti. Il tool le riporta come scadute e i 12 beat attivi come scoperti; la review deve proporre il rimappaggio, non 12 scene nuove.",
    framework: "hero_journey",
    plot: "Elena torna al paese per il funerale del padre e scopre che l'uomo che credeva innocuo aveva passato trent'anni a raccogliere prove contro il sindaco.",
    instructions:
      "Un giallo di paese in cui la colpa è collettiva. Il finale deve costare a Elena la possibilità di andarsene di nuovo.",
    characters: CALA_VERDE_CHARACTERS,
    notes: CALA_VERDE_NOTES,
    scenes: CALA_VERDE_THREE_ACTS,
  },
  {
    title: `${FIXTURE_PREFIX} 7 · Scheletro dichiarato`,
    expectation:
      "15 scene vuote, una per beat, ognuna che rivendica il suo: sulle etichette il libro sarebbe coperto al 100%. Il tool non deve riportare nessun beat come coperto, ma tutti come 'dichiarati, non pianificati', e la review deve dire che non c'è ancora niente di scritto.",
    framework: "save_the_cat_beats",
    plot: "Un uomo eredita dal padre una casa che nelle mappe catastali non esiste.",
    instructions: "",
    characters: [],
    notes: [],
    scenes: DECLARED_SKELETON,
  },
];

// ---- Insertion -------------------------------------------------------------

async function createFixture(ownerId: string, fixture: BookFixture): Promise<string> {
  const bookId = randomUUID();
  await db.insert(book).values({ id: bookId, ownerId, title: fixture.title });

  await db.insert(novelMeta).values({
    id: randomUUID(),
    bookId,
    plot: fixture.plot,
    instructions: fixture.instructions,
    framework: fixture.framework,
  });

  if (fixture.characters.length > 0) {
    await db.insert(character).values(
      fixture.characters.map((c, i) => ({ id: randomUUID(), bookId, ...c, orderIndex: i })),
    );
  }

  if (fixture.notes.length > 0) {
    await db.insert(note).values(
      fixture.notes.map((n, i) => ({ id: randomUUID(), bookId, ...n, orderIndex: i })),
    );
  }

  await db.insert(scene).values(
    fixture.scenes.map((s, i) => ({
      id: randomUUID(),
      bookId,
      ...s,
      // A fixture's text says what it is, as a book saved before the flag was.
      outline: !isProse(s.content),
      orderInChapter: i,
      chronologicalOrder: i,
    })),
  );

  return bookId;
}

async function main(): Promise<void> {
  assertTestDatabase(process.env.DATABASE_URL ?? "", "db:fixtures");
  const [demo] = await db.select().from(user).where(eq(user.email, DEMO_EMAIL)).limit(1);
  if (!demo) {
    throw new Error(`Demo user ${DEMO_EMAIL} not found — run \`pnpm db:seed\` first.`);
  }

  const stale = await db
    .select({ id: book.id })
    .from(book)
    .where(and(eq(book.ownerId, demo.id), like(book.title, `${FIXTURE_PREFIX}%`)));
  for (const b of stale) {
    await db.delete(book).where(eq(book.id, b.id));
  }
  if (stale.length > 0) console.log(`Removed ${stale.length} stale fixture book(s).\n`);

  for (const fixture of FIXTURES) {
    const bookId = await createFixture(demo.id, fixture);
    console.log("=".repeat(78));
    console.log(fixture.title);
    console.log(`book id: ${bookId}`);
    console.log(`atteso:  ${fixture.expectation}`);
    console.log("-".repeat(78));
    // The check that is handed every count: the scenes, the proposals and the beats.
    console.log(structuralFacts(await loadBookSnapshot(bookId), "framework"));
    console.log();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
