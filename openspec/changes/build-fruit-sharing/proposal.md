## Why

Fruit sharing is the second of the two chosen apps. It teaches fair sharing, the idea behind division, without words or numbers. The design is approved and playable (`design/index.html`), but there is no app yet.

## What Changes

- Build the puzzle: a child moves fruit from a tree into hanging baskets that sink lower as they fill, until every basket has the same.
- Make nine new puzzles a day: three Easy, three Medium and three Hard.
- Give the ready-made shared screens this app's look: orchard scenery, crates and flower badges.
- Test it by script and on real phones, and fix what is found.
- Add an icon, an opening picture, a store page and a privacy policy, and release on Google Play.

Not included: payment, music, other languages on the parent screen, and an iPhone version.

## Capabilities

### New Capabilities
- `daily-puzzles`: the sharing puzzles a child gets each day, and how fruit and baskets behave
- `players`: choosing who is playing, and making a badge
- `progress`: stars, carrying on where you stopped, and the two leader boards
- `parent-area`: the sum that keeps children out, erasing, sound and privacy
- `sounds`: wind, water and small natural sounds
- `store-release`: the icon, permissions, privacy policy and store page

### Modified Capabilities

None. This is the first plan for this app.

## Impact

- New: `src/puzzle.ts`, `src/Fruit.tsx`, `src/scenery.ts`, `src/config.ts`, `App.tsx`, `index.ts`, `test/puzzle.test.ts`
- Ready and mostly unchanged: `src/shared/`, `assets/sounds/`, `tools/`
- Later: `assets/`, `app.json`, `eas.json`, `store/`, a public privacy policy page
- Outside this folder: an Expo project for builds and a Google Play listing, both in the user's accounts
