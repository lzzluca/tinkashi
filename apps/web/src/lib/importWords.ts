import type { ChapterKind } from "@ink/shared";

/** What a word of the import stands for: a folder's role, or a chapter's kind. */
export type ImportWordKey = "scenes" | "characters" | "notes" | "plot" | ChapterKind;

/**
 * The words the import knows a folder or a chapter by, one list per language:
 * the official languages of the European Union and Norwegian. The only place
 * a word is written; `bookFiles.ts` reads them ignoring case and accents.
 * Every word outside English is confirmed by a dictionary, singular and plural
 * (GitHub issue #162, 20-code-review/39:
 * the source of each language, and the words left out). A role or a kind
 * that is missing from a language had nothing confirmed.
 */
export const IMPORT_WORDS: Record<string, Partial<Record<ImportWordKey, readonly string[]>>> = {
  // English: the names the import has always known, not from the dictionary.
  en: {
    scenes: ["scene", "scenes"],
    characters: ["character", "characters", "cast"],
    notes: ["note", "notes", "journal", "research"],
    plot: ["plot", "outline", "story"],
    chapter: ["chapter"],
    prologue: ["prologue"],
    interlude: ["interlude"],
    epilogue: ["epilogue"],
  },
  // Bulgarian
  bg: {
    scenes: ["сцена", "сцени", "картина", "картини"],
    characters: ["герой", "герои"],
    notes: ["записка", "записки", "бележка", "бележки"],
    plot: ["сюжет", "сюжети"],
    chapter: ["глава", "глави"],
    epilogue: ["послеслов", "послеслови", "епилог", "епилози"],
  },
  // Croatian
  hr: {
    scenes: ["scena", "scene", "prizor", "prizori"],
    characters: ["karakter", "karakteri", "lik", "likovi"],
    notes: ["zabeleška", "zabeleške", "zabilješka", "zabilješke", "bilješka", "bilješke", "opaska", "opaske"],
    plot: ["radnja", "radnje"],
    chapter: ["poglavlje", "poglavlja", "glava", "glave"],
    prologue: ["prolog", "prolozi"],
    epilogue: ["pogovor", "pogovori", "epilog", "epilozi"],
  },
  // Czech
  cs: {
    scenes: ["scéna", "scény"],
    characters: ["postava", "postavy"],
    notes: ["zápis", "zápisy", "zápisek", "zápisky", "poznámka", "poznámky"],
    plot: ["děj", "děje", "syžet", "zápletka", "zápletky"],
    chapter: ["kapitola", "kapitoly", "hlava", "hlavy"],
    prologue: ["prolog", "prology"],
    interlude: ["mezihra", "mezihry"],
    epilogue: ["epilog", "epilogy", "doslov", "doslovy"],
  },
  // Danish
  da: {
    scenes: ["scene", "scener"],
    characters: ["figur", "figurer", "rolle", "roller", "person", "personer"],
    notes: ["note", "noter"],
    plot: ["handling", "handlinger", "intrige", "intriger"],
    chapter: ["kapitel", "kapitler"],
    epilogue: ["efterord", "epilog", "epiloger"],
  },
  // Dutch
  nl: {
    scenes: ["scène", "scènes"],
    characters: ["personage", "personages", "karakter", "karakters"],
    notes: ["aantekening", "aantekeningen", "nota", "nota's", "noot", "noten", "notitie", "notities"],
    plot: ["plot", "plots", "intrige", "intriges", "verhaallijn", "verhaallijnen"],
    chapter: ["hoofdstuk", "hoofdstukken", "kapittel", "kapittelen", "kapittels", "chapiter", "chapiters"],
    prologue: ["proloog", "prologen"],
    interlude: ["tussenspel", "tussenspelen", "interludium", "interludia", "interludiums"],
    epilogue: ["epiloog", "epilogen", "nawoord", "nawoorden"],
  },
  // Estonian
  et: {
    characters: ["tegelane", "tegelased"],
    chapter: ["peatükk"],
  },
  // Finnish
  fi: {
    scenes: ["kohtaus", "kohtaukset"],
    characters: ["hahmo", "hahmot", "henkilöhahmo", "henkilöhahmot", "henkilö", "henkilöt"],
    notes: ["muistiinpano", "muistiinpanot", "muistilappu", "muistilaput", "muistutus", "muistutukset", "huomio", "huomiot"],
    plot: ["juoni", "juonet"],
    chapter: ["luku", "luvut"],
    prologue: ["prologi", "prologit"],
    interlude: ["välinäytös", "välinäytökset", "välisoitto", "välisoitot"],
    epilogue: ["epilogi", "epilogit", "jälkikirjoitus", "jälkikirjoitukset", "loppusanat", "jälkipuhe", "jälkipuheet", "loppunäytös", "loppunäytökset"],
  },
  // French
  fr: {
    scenes: ["scène", "scènes"],
    characters: ["personnage", "personnages"],
    notes: ["note", "notes"],
    plot: ["intrigue", "intrigues"],
    chapter: ["chapitre", "chapitres"],
    prologue: ["prologue", "prologues"],
    interlude: ["interlude", "interludes", "intermède", "intermèdes"],
    epilogue: ["épilogue", "épilogues"],
  },
  // German
  de: {
    scenes: ["Szene", "Szenen"],
    characters: ["Figur", "Figuren"],
    notes: ["Notiz", "Notizen", "Zettel"],
    plot: ["Handlung", "Handlungen", "Plot", "Plots", "Handlungsstrang", "Handlungsstränge"],
    chapter: ["Kapitel"],
    prologue: ["Prolog", "Prologe"],
    interlude: ["Zwischenspiel", "Zwischenspiele", "Interludium", "Interludien"],
    epilogue: ["Epilog", "Epiloge"],
  },
  // Greek
  el: {
    scenes: ["σκηνή", "σκηνές"],
    characters: ["χαρακτήρας", "χαρακτήρες", "πρόσωπο", "πρόσωπα", "ήρωας", "ήρωες"],
    notes: ["σημείωση", "σημειώσεις"],
    plot: ["πλοκή", "πλοκές", "υπόθεση", "υποθέσεις"],
    chapter: ["κεφάλαιο", "κεφάλαια"],
    prologue: ["πρόλογος", "πρόλογοι"],
    interlude: ["ιντερλούδιο"],
    epilogue: ["επίλογος", "επίλογοι"],
  },
  // Hungarian
  hu: {
    scenes: ["jelenet", "jelenetek"],
    characters: ["szereplő", "szereplők", "alak", "alakok"],
    notes: ["jegyzet", "jegyzetek"],
    plot: ["cselekmény", "cselekmények"],
    chapter: ["fejezet", "fejezetek"],
    prologue: ["prológus", "prológusok"],
    interlude: ["közjáték"],
    epilogue: ["utószó", "utószók", "epilógus"],
  },
  // Irish
  ga: {
    scenes: ["radharc", "radhairc"],
    characters: ["pearsa", "pearsana", "carachtar", "carachtair"],
    chapter: ["caibidil", "caibidlí"],
    epilogue: ["iarfhocal", "iarfhocail"],
  },
  // Italian
  it: {
    scenes: ["scena", "scene"],
    characters: ["personaggio", "personaggi"],
    notes: ["nota", "note", "memoria", "memorie", "appunto", "appunti"],
    plot: ["trama", "trame", "ordito", "orditi", "canovaccio", "canovacci", "intrigo", "intrighi", "intreccio", "intrecci"],
    chapter: ["capitolo", "capitoli"],
    prologue: ["prologo", "prologhi"],
    interlude: ["interludio", "interludi"],
    epilogue: ["epilogo", "epiloghi"],
  },
  // Latvian
  lv: {
    plot: ["sižets"],
  },
  // Lithuanian
  lt: {
    characters: ["veikėjas", "personažas", "personažai"],
    notes: ["pastaba", "pastabos"],
    plot: ["siužetas", "siužetai"],
  },
  // Maltese
  mt: {
    scenes: ["xena", "xeni"],
    characters: ["karattru", "karattri"],
  },
  // Norwegian
  no: {
    scenes: ["scene", "scener", "scenar"],
    characters: ["karakter", "karakterer", "karakterar", "figur", "figurer", "figurar"],
    notes: ["note", "noter", "notar", "notat", "notater"],
    plot: ["intrige", "intriger", "intrigar", "plott", "handling", "handlinger", "handlingar"],
    chapter: ["kapittel", "kapitler"],
    epilogue: ["epilog", "epiloger"],
  },
  // Polish
  pl: {
    scenes: ["scena", "sceny"],
    characters: ["postać", "postacie", "postaci"],
    notes: ["notatka", "notatki", "notka"],
    plot: ["fabuła", "fabuły"],
    chapter: ["rozdział", "rozdziały"],
    prologue: ["prolog", "prologi"],
    interlude: ["interludium", "interludia", "intermedium", "intermedia", "intermezzo", "intermezza"],
    epilogue: ["epilog", "epilogi"],
  },
  // Portuguese
  pt: {
    scenes: ["cena", "cenas", "quadro", "quadros"],
    characters: ["personagem", "personagens"],
    notes: ["nota", "notas"],
    plot: ["argumento", "argumentos", "trama", "tramas", "enredo", "enredos", "intriga", "intrigas"],
    chapter: ["capítulo", "capítulos"],
    prologue: ["prólogo", "prólogos"],
    interlude: ["interlúdio", "interlúdios"],
    epilogue: ["epílogo", "epílogos"],
  },
  // Romanian
  ro: {
    scenes: ["scenă", "scene"],
    characters: ["personaj", "personaje"],
    notes: ["notă", "note", "notiță", "notițe"],
    chapter: ["capitol", "capitole"],
    prologue: ["prolog", "prologe", "prologuri"],
    interlude: ["interludiu", "interludii"],
    epilogue: ["epilog", "epiloge", "epiloguri"],
  },
  // Slovak
  sk: {
    characters: ["postava", "postavy"],
    plot: ["sujet", "sujety", "dej", "deje"],
    chapter: ["kapitola", "hlava", "hlavy"],
    epilogue: ["epilóg", "epilógy"],
  },
  // Slovenian
  sl: {
    scenes: ["prizor"],
    notes: ["opomba"],
    chapter: ["poglavje"],
  },
  // Spanish
  es: {
    scenes: ["escena", "escenas"],
    characters: ["personaje", "personajes"],
    notes: ["nota", "notas"],
    plot: ["argumento", "argumentos", "trama", "tramas"],
    chapter: ["capítulo", "capítulos"],
    prologue: ["prólogo", "prólogos"],
    interlude: ["interludio", "interludios"],
    epilogue: ["epílogo", "epílogos"],
  },
  // Swedish
  sv: {
    scenes: ["scen", "scener"],
    characters: ["karaktär", "karaktärer"],
    notes: ["anteckning", "anteckningar", "lapp", "lappar", "not", "noter", "notis", "notiser"],
    plot: ["handling", "handlingar"],
    chapter: ["kapitel"],
    prologue: ["prolog", "prologer"],
    epilogue: ["epilog", "epiloger"],
  },
};
