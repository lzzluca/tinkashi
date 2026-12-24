Read the whole text of one scene.

What it does:

- It returns the scene's whole text, with its category and its beat.
- It changes nothing, and the user sees nothing.

When to use it: the book below shows only the summary or the first lines of
a scene, and you need what the scene says to answer the user yourself. For
example they ask what happens in scene 4, or what you think of it.

When not to use it:

- The book below already shows the scene whole.
- The user asks you to change the scene: the tool that writes reads it
  itself.
- The user asks for a review: the review reads every scene itself.

One scene per call.

What to give it: the scene's id in `sceneIds`.
