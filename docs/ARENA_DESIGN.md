# Illustrated arena

The lobby follows the supplied blue-and-gold game hall reference: profile and real resources above, a left shortcut rail, one large classic card, four central cards, three smaller right cards, daily progress, and bottom navigation. Portrait mode uses a scrolling two-column layout. Landscape uses a viewport-height grid with explicit header, title, content, progress, and footer rows; cards take the remaining height. Screens down to 568?320 and 640?280 are checked without page scrolling or overlapping controls. Compact landscape omits secondary card descriptions where needed.

Existing actions remain connected to the existing API. Gold, stars, activity, and daily progress use the player profile; no currencies or multiplayer modes are simulated in production. The classic card and quick-start button both start the existing AI match.

`public/arena-art.png` is an original imagegen-generated four-quadrant asset atlas (cat characters, mountain shrine, lightning stones, and floating Go board), generated for this redesign. CSS selects each quadrant; no remote image service is needed. Lobby overrides are scoped in `src/arena.css`, after the existing theme. The new classic label includes all five supported languages.

`public/arena-cat.png` is the standalone mascot illustration generated from the user's pet photo: a long-haired black-and-white cat with a broad white face, pink nose, and olive-gold eyes in blue-and-gold scholar robes. It replaces the atlas characters on the classic and task cards and supplies avatar 0; uploaded portraits keep precedence. The original pet photograph is not bundled in the application.

Validation: TypeScript/Vite build, existing tests, and browser checks with temporary mocked API responses at 1600×900, 844×390, and 390×844. Browser checks cover horizontal overflow and navigation to AI opponents, quests, and the notebook. Full live matches require the external puzzle dataset described in PLAYTEST.md.
