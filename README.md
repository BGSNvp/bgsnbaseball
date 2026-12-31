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

## GameChanger → BGSN (controller)
The **GameChanger → BGSN** box at the top of the controller copies GameChanger's live inning, count, outs, runners and score into this game every 3 seconds (the same fields the BGSN Stream app copies). Paste the GameChanger game link (`web.gc.com/teams/…/schedule/<game id>/…`), press **ON**, and keep the page open. The link and ON are remembered on that device. A baseball link only works on the baseball controller, and a softball link only on the softball one.

GameChanger only answers its own web pages, so the controller reads it through a small Cloudflare Worker, `gc-relay/worker.js` (free plan). It only passes on `GET /situation/<game id>`, and only to pages on `bgsnvp.github.io`. Deploy it with `npx wrangler deploy` from `gc-relay/`, then put its address in `RELAY` in `gc-sync.js`.
