import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import remarkMarks, { plainText } from "./remarkMarks";

const render = (text: string) => renderToStaticMarkup(<Markdown remarkPlugins={[remarkMarks]}>{text}</Markdown>);

describe("remarkMarks", () => {
  it("renders <mark> around a passage, with the markdown inside it", () => {
    expect(render("He <mark>orders a *second* coffee</mark> and pays.")).toBe(
      "<p>He <mark>orders a <em>second</em> coffee</mark> and pays.</p>",
    );
  });

  it("renders a note inline as a .note span and on its own line as a .note paragraph", () => {
    expect(render("She says nothing. <!-- too flat, rewrite --> The debt is on the table.")).toBe(
      '<p>She says nothing. <span class="note">too flat, rewrite</span> The debt is on the table.</p>',
    );
    expect(render("A paragraph.\n\n<!-- check the dates -->\n\nAnother.")).toBe(
      '<p>A paragraph.</p>\n<p class="note">check the dates</p>\n<p>Another.</p>',
    );
  });

  // GitHub issue #396: dialogue the writer set between << and >> read as <>, its words dropped as a tag.
  it("shows every other HTML as the text it is, in a line and on a line of its own, and drops an unclosed mark", () => {
    expect(render("Hi <script>alert(1)</script> there <b>bold</b>.")).toBe(
      "<p>Hi &lt;script&gt;alert(1)&lt;/script&gt; there &lt;b&gt;bold&lt;/b&gt;.</p>",
    );
    expect(render("Luca disse piano, <<Gli fa male.>>")).toBe("<p>Luca disse piano, &lt;&lt;Gli fa male.&gt;&gt;</p>");
    expect(render("A paragraph.\n\n<Neanche un pezzettino>\n\nAnother.")).toBe(
      "<p>A paragraph.</p>\n<p>&lt;Neanche un pezzettino&gt;</p>\n<p>Another.</p>",
    );
    expect(render("Hi <mark>there.")).toBe("<p>Hi there.</p>");
  });

  it("plainText strips markup, notes and breaks for a preview", () => {
    expect(plainText("**Marco** says *nothing*. <!-- too flat --> <mark>The debt</mark> is here.\n\n***\n\n# Later")).toBe(
      "Marco says nothing. The debt is here. Later",
    );
  });
});
