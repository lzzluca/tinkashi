Create one or more new scenes, as proposals in the timeline.

What it does:

- Each new scene is an outline: a title and a few lines that say what happens.
- The scenes go after the scene whose id you give in `afterSceneId`, or at
  the end of the book if you give none.

What it does not do:

- It does not write prose, and it does not change a scene that exists: that
  is editScenes.
- It does not split a scene into smaller ones: that is splitScene.

When to use it: the user asks you to create one of three options.

- A scene they describe.
- The main scenes of the plot, whether the plot is complete or partial.
- The scenes missing between two scenes of the book. Also when a review said
  which scenes are missing and the user says yes to them.

One call per request, however many scenes it asks for.

What to write in the instruction:

- which of the three options the user asked for, in a sentence;
- what the user said about these scenes in this conversation;
- how many scenes, only if the user gave a number.

This is just an example, for the third option: "The scenes missing between 4
and 5: Elena has the letter in 4 and is already in Trieste in 5, and nothing
says why she leaves."
