# The Board — sticky note to-do list

A corkboard-themed to-do list. Tasks are sticky notes you pin to the board,
each with an optional due date and time, an urgent flag, and one-tap complete.

## Files

- `index.html` — page structure
- `style.css` — corkboard background, sticky note styling, layout
- `script.js` — state, rendering, and persistence logic

## Running it

Just open `index.html` in a browser. No build step, no dependencies.

## Features

- Add a task with optional due date + time
- Mark a note "urgent" — it always renders pink and sorts to the top
- Tap the check mark to complete (strikes the text, fades the note)
- Delete with the ✕
- Filter by Open / All / Done
- Saves automatically to the browser's local storage, so tasks persist
  between visits on the same device/browser

## Notes for customizing

- Note colors cycle yellow → blue → green → pink via `nth-child` in
  `style.css` — add more colors to the rotation there.
- Storage key is `board_notes_v1` in `script.js`, in case you want to
  reset saved data or version the schema later.
