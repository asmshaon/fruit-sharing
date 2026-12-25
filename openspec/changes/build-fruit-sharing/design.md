## Context

Ready in this folder: the shared screens and saving (`src/shared/`), sounds, settings, and the approved design in `design/index.html`, whose script holds the exact rules, sizes and drawings. The sister app uses the same shared screens and has passed its browser tests; neither has been tried on a real phone. See `proposal.md` for the reasons and `CLAUDE.md` for the layout.

An app plugs into the shared screens with one `AppConfig` (look, sounds, scenery, board, players) and one puzzle component. That component gets `date`, `level`, `round`, `done` and `onSolved`, and offers `hint()` and `finish()`.

## Goals / Non-Goals

**Goals:**
- The app looks and behaves like the approved design
- Puzzle rules are plain functions that can be tested without a phone

**Non-Goals:**
- Changing the shared screens, except where this puzzle needs it
- Sharing code with the other app: each has its own copy of `src/shared/`

## Decisions

**Puzzle rules in `src/puzzle.ts`, without React.** It makes the day's puzzles, says how deep a basket hangs, where the nth fruit sits in a heap, how much a basket holds, and whether the puzzle is solved. The screen only draws and asks. Alternative: keep the rules inside the component, as in the design's script, which cannot be tested over two years of dates.

**Weights 13 and 8.** Heavy fruit (pomegranate, pear) and light fruit (orange, lemon, fig) use numbers that share no factor, so within the basket limits level always means equal. Keep these numbers.

**Which fruit is where is React state; where it is drawn is a pose.** Moving a fruit updates the state once, then every basket and the fruit in it glide together for the same time with the same easing, so heaps never slide out of their baskets. A fruit held by a finger is left out until it is dropped. Alternative: compute positions during drawing, which would jump instead of glide.

**Three layers for each basket.** Back of the basket, then fruit, then the woven front, so fruit sits inside. The held fruit is drawn above everything. The front must let touches through.

**Ropes in a window that starts at the beam.** Each rope is one long line that moves with its basket, inside a clipped area whose top edge is the beam. Alternative: redraw the rope on every frame, which is slow on cheap phones.

**Taps on a basket use a touch area over the whole basket column,** from the beam to the grass, because small children aim roughly.

**No internet permission in store builds.** The template adds `INTERNET`. An `app.config.js` that reads `app.json` adds `android.permission.INTERNET` to `blockedPermissions` for the `preview` and `production` build profiles only, because Expo Go and development builds need it. Then the phone itself proves that nothing is sent. Alternative: only promise it in the policy, which parents cannot check. If a preview build does not run without the permission, keep it and change the spec with the user's agreement.

**Icon drawn in code.** One script draws the icon as SVG with the same helpers as the game and saves every size through Chrome: the icon, the three Android layers, the opening picture, and the store icon and banner. Then all of them change together. Alternative: a drawing program, which would drift from the game's look.

**Builds with EAS, like the user's other mobile app.** This computer has no Android SDK and little free disk space. Three profiles: `development`, `preview` (an APK to install directly) and `production` (an app bundle with a rising version number). Alternative: local builds, which need about 10 GB of tools.

**English only for the first release.** Only the parent screen has text, so more languages can be added later without touching the game.

## Risks / Trade-offs

- [Up to about 15 moving fruits plus baskets may be slow on a cheap phone] → each fruit is one small picture that is drawn once and only moved; measure on the slowest phone available
- [Two fingers may move two fruits at the same time] → decide every move from the latest state, never from an old copy
- [The shared screens may need a fix that the other app needs too] → fix it here and tell the user; never edit the other folder
- [Sounds were made by code and checked only by numbers] → the user listens on a phone before anything else is polished; `tools/sounds.mjs` can change each sound
- [Google asks new personal developer accounts for 12 testers during 14 days in a row before release] → find out early which kind of account it is, and start that test as soon as the first store build is good
- [Rules for children's apps change] → read the current Play Console pages again just before filling in the forms
- [The package name can never change after the first upload] → the user confirms it before that upload

## Migration Plan

There is nothing to migrate for the first release. After it, `saveKey` and the saved fields must stay the same. Release in stages (internal test, closed test, then everyone), so a bad version can be stopped before most people get it.

## Open Questions

- Where will the public privacy policy page live, and which contact address goes on it? Needed at step 9. Both apps can use one page.
