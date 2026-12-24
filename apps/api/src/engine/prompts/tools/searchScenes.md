Find the scenes where given words appear. It is for you: to find the scene
the user is talking about when the book below does not show which one it is.

What it does:

- It searches the title and the text of every scene, proposals included.
- It returns up to 20 scenes, each with a short passage around the words.
- It finds a scene only when the scene holds every word you give, in any
  order and anywhere in it. Small words count too: "a bird sky" finds "I saw
  a beautiful bird in the sky", and does not find "the bird in the sky".
- It matches words exactly as they are written, not their meaning: "bird"
  does not find "birds", and it does not find "sparrow".

When to use it: the user refers to a scene by what happens or is said in
it, and the book below does not show which scene that is. For example:
"rewrite the scene where Elena finds the letter".

When not to use it: the user wants to search the book themselves. Tell them
the timeline has a search box.

What to give it: in `query`, words that must be in the scene, in the
language of the book.

- The user quotes words of the scene: give those words as they are. For
  example "under the rain".
- The user describes what happens: give one or two words the scene must
  hold, with no small words (a, the, of). For example, for "the scene where
  Elena finds the letter": "Elena letter".

The passage is only a few words: before you answer on a scene it found,
read it with readScene.
