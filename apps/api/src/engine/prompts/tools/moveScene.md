Move one scene to another place in the book.

What it does:

- It moves the scene to another place in its chapter, into another chapter,
  or out of every chapter.
- It moves directly: a move changes no text, so there is nothing for the
  user to accept.

What it does not do:

- It does not move a whole chapter: that is moveChapter.
- It does not move a proposal: the user accepts or discards it first.

When to use it: the user asks you to move a scene, or says yes to a move you
suggested.

One scene per call.

What to give it:

- which scene: its id in `sceneIds`;
- where it goes. Give one of these, and only one:
  - `beforeSceneId`: the id of the scene it goes right before;
  - `afterSceneId`: the id of the scene it goes right after;
  - `chapterId`: the id of a chapter, and the scene becomes the last of that
    chapter. To take the scene out of every chapter, give "loose" in place
    of the id.

Next to a scene, the moved scene goes into that scene's chapter.

These are just examples:

- "Put the letter scene right after the funeral": the id of the funeral
  scene in `afterSceneId`.
- "Make it the first scene of chapter 2": the id of the scene that is first
  in chapter 2 today, in `beforeSceneId`.
- "Move it to the end of chapter 3": the id of chapter 3 in `chapterId`.
