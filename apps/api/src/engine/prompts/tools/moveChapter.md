Move one whole chapter to another place among the chapters of the book.

What it does:

- It moves the chapter with all its scenes.
- It moves directly: a move changes no text, so there is nothing for the
  user to accept.

What it does not do:

- It does not move a scene from one chapter to another: that is moveScene.
- It does not make, rename or delete a chapter: the user does that in the
  timeline.

When to use it: the user asks you to move a chapter, or says yes to a move
you suggested.

One chapter per call.

What to give it:

- which chapter: its id in `chapterId`;
- where it goes. Give one of these, and only one:
  - `beforeChapterId`: the id of the chapter it goes right before;
  - `afterChapterId`: the id of the chapter it goes right after.

With neither, the chapter becomes the last of the book.

These are just examples:

- "Put the chapter on the trial before the one on the island": the id of
  the island chapter in `beforeChapterId`.
- "Make it the first chapter": the id of the chapter that is first today,
  in `beforeChapterId`.
