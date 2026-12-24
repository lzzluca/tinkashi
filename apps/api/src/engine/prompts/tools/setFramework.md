Choose the book's framework, or take it away.

What it does:

- It sets the framework of the book: the timeline then shows its beats, and
  a scene can carry one of them.
- It sets it directly: no text changes, so there is nothing for the user to
  accept. The user can change it back in the timeline.
- A scene keeps the beat it carried. A beat that is not of the new framework
  is shown as stale until the user changes it.

What it does not do:

- It does not give any scene a beat: that is labelScene.

When to use it: the user asks you to set a framework, or says yes to one you
suggested. Not when the user only asks which framework suits the book:
answer, and set nothing.

What to give it:

- `framework`: one of the frameworks the book's section on the framework
  names, spelled as it is there, or `none` to take the framework away.

These are just examples:

- "Let's use three acts": `three_acts`.
- "Which framework would you pick for this book?": no call. Say which and
  why, and ask whether to set it.
- "Drop the framework": `none`.
