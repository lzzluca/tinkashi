Offer the user a card that gives one scene of the book a beat of the
framework.

What it does:

- It shows the user a card with the scene and the beat. The user accepts or
  discards it.
- It saves nothing: the scene takes the beat only when the user accepts.

What it does not do:

- It does not make a new scene for a beat: that is createScenes.
- It does not change the scene's text: that is editScenes.

When to use it:

- A scene of the book already does the job of a beat that no scene has: the
  beat needs no new scene.
- A scene still carries a beat of another framework, from before the user
  changed framework, and a beat of the framework in use fits it.
- The user asks you to give a scene a beat.

When not to use it: the book has no framework.

One scene per call.

What to give it:

- which scene: its id in `sceneIds`;
- the beat in `beat`, spelled exactly as the framework spells it.

This is just an example: no scene has the beat "Meeting the Mentor", and in
scene 6 Elena meets the old keeper who teaches her to read the charts. That
scene already does the beat's job: its id in `sceneIds`, "Meeting the
Mentor" in `beat`.
