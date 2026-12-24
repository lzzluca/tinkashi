Write a new text for one or more scenes of the book, as proposals in the
timeline.

What it does:

- For each scene whose id you give, it writes a new text from your
  instruction: the prose of an outline, a rewrite, a translation, a shorter
  version, another point of view, tone or tense. Any change to what a scene
  says.
- The new text waits as a proposal. When the user accepts it, the scene
  takes the new text, and its place in the book stays the same.
- A scene that is itself a proposal is changed where it is.

What it does not do:

- It does not create a scene that is not in the book: that is createScenes.
- It does not split a scene into smaller ones: that is splitScene.
- It does not show a piece of prose in the chat: that is sampleProse.

When to use it: the user asks you to write a scene that is still an outline,
or to change the text of one or more scenes.

One call per request, with every scene it concerns. "Translate all of them"
is one call with the id of every scene.

What to write in the instruction:

- what to do to each scene;
- what the user said about it in this conversation: for example the length,
  what to keep, what to drop.

This is just an example: "Write the prose of this scene. The user wants it
short, and Elena says nothing until the last line."
