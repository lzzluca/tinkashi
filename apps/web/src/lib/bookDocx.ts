import { AlignmentType, Bookmark, Document, HeadingLevel, HighlightColor, InternalHyperlink, Packer, Paragraph, TextRun } from "docx";
import { SCENE_BREAK, type Manuscript, type ManuscriptSection } from "./bookMarkdown";
import { sceneBlocks, type Block } from "./sceneBlocks";

// ============================================================
// The manuscript as a Word file — the second writer over `manuscript`, next
// to `bookMarkdown`.
//
// The file names Word's own styles (Title, Heading 1, Normal by default) and
// sets no font, size or spacing: the text takes the look of whoever opens it.
// A manuscript that kept the writer's marks carries them without tracked
// comments: a marked passage as Word's yellow highlight, a note as its text
// in square brackets where it stood.
// Every piece of the user's text goes in as a text node the library escapes;
// nothing here builds XML.
//
// Imported only through a dynamic `import()`: the library stays out of the
// app's first load.
// ============================================================

const sceneBreak = () => new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun(SCENE_BREAK)] });

const paragraph = (block: Block): Paragraph =>
  block.kind === "break"
    ? sceneBreak()
    : new Paragraph({
        children: block.runs.map(
          ({ text, bold, italics, highlight }) =>
            new TextRun({ text, bold, italics, ...(highlight ? { highlight: HighlightColor.YELLOW } : {}) }),
        ),
      });

export interface BookDocxOptions {
  /** Open the file with the chapter titles, each a link to its chapter. Nothing when the book has no chapters. */
  contents?: boolean;
}

/**
 * The manuscript as the bytes of a `.docx`: the title, a Heading 1 per chapter, a centred mark between scenes.
 *
 * The contents are a plain list of links to bookmarks on the headings, not
 * Word's contents field: no page numbers, and nothing to update on opening.
 * A bookmark's name is its chapter's position, never the user's text.
 */
export function bookDocx({ title, sections }: Manuscript, { contents = false }: BookDocxOptions = {}): Promise<Uint8Array> {
  const anchors = new Map(sections.filter(({ heading }) => heading !== null).map((section, i) => [section, `chapter_${i + 1}`]));
  const linked = (section: ManuscriptSection) => (contents ? anchors.get(section) : undefined);

  const list = sections.flatMap((section) => {
    const anchor = linked(section);
    return anchor === undefined || section.heading === null
      ? []
      : [new Paragraph({ children: [new InternalHyperlink({ anchor, children: [new TextRun({ text: section.heading, style: "Hyperlink" })] })] })];
  });
  const body = sections.flatMap((section) => {
    const { heading, texts } = section;
    const anchor = linked(section);
    const name = heading === null ? [] : [new TextRun(heading)];
    return [
      ...(heading === null
        ? []
        : [new Paragraph({ heading: HeadingLevel.HEADING_1, children: anchor === undefined ? name : [new Bookmark({ id: anchor, children: name })] })]),
      ...texts.flatMap((text, i) => [...(i === 0 ? [] : [sceneBreak()]), ...sceneBlocks(text).map(paragraph)]),
    ];
  });
  const document = new Document({
    title,
    sections: [{ children: [new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(title)] }), ...list, ...body] }],
  });
  return Packer.pack(document, "uint8array");
}
