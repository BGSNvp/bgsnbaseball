# BGSN Baseball Scoreboard

YoloBox/OBS overlay + phone controller for BGSN baseball. Separate from football and basketball.

## Pages
- **Controller:** `index.html` (GAME VIEW = one-screen phone layout)
- **Overlay (1920×1080 browser source):** `bgsn-bsb-overlay.html`
- **Softball:** `softball.html` (controller) and `softball-overlay.html` (overlay). They forward to the same pages with `?softball`, which saves to `softball/live` instead, so a baseball and a softball game can run at the same time.

All game data lives in one Firestore document, `baseball/live`, in the **basketball** Firebase project (`firebase-config.js`), so the same email and password works for both.

## Game buttons
- **Ball 4** = walk: batter to 1st, only forced runners move up; bases loaded scores a run for the team at bat.
- **Strike 3** = out. A **foul** never makes strike 3.
- **3rd out** starts the next half-inning (bases, count and outs cleared).
- **UNDO** takes back the last game button (kept on that phone only, cleared on reload).
- Top half: away bats. Bottom half: home bats.

## Sign-in
The controller asks for an email and password once per phone (`bsb-auth.js`); the overlay never signs in.
The lock is `firestore.rules`, which covers basketball, baseball AND softball because they share the project:
**Firebase console → bgsnbasketball → Firestore Database → Rules**, paste `firestore.rules`, **Publish**.
