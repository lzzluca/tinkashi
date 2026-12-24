Offer the user a card that changes text that is already there: in this
book's instructions, in its plot, in a character's description, or in a
note.

What it does:

- It shows the user a card with the text as it is and the text you propose.
  The user applies or discards it.
- It saves nothing: the text changes only when the user applies the card.
- It can remove text: the card then shows what goes.

What it does not do:

- It does not add text to what is there: that is save.
- It does not change a scene: that is editScenes.
- It does not write a plot, or write one again: that is writePlot.

When to use it: what must change is text that is there, whoever wrote it,
you included.

- The user asks you to correct, reword or remove something in the
  instructions, in the plot, in a character or in a note.
- Something written there is no longer true after what the user told you.

One change per call.

What to give it:

- where the text is. One of these four:
  - the book's instructions: "instructions" in `where`, and no id;
  - the plot: "plot" in `where`, and no id;
  - a character's description: "character" in `where`, and the character's
    id in `characterId`;
  - a note: "note" in `where`, and the note's id in `noteId`;
- the text to change, in `find`. Copy it word for word as it stands, and
  give enough of it that it occurs only once there;
- the text that takes its place, in `replaceWith`. To remove the text, leave
  `replaceWith` empty.

These are just examples:

- The book's instructions say "Write in the past tense", a line the user
  wrote, and the user now wants the present tense: "instructions" in
  `where`, "Write in the past tense" in `find`, "Write in the present
  tense" in `replaceWith`.
- Elena's description says "She is 30 and lives in Genoa", and the user
  tells you she is 34: "character" in `where`, Elena's id in `characterId`,
  "She is 30" in `find`, "She is 34" in `replaceWith`.
