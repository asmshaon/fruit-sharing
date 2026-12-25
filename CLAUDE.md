# Fruit sharing

A children's puzzle app for Android: share fruit from a tree equally between hanging baskets, which sink lower as they fill. Nine new puzzles a day.

**Not built yet.** The shared screens, sounds, settings and tests are ready. `App.tsx`, `index.ts` and the four files marked * are still to be written.

The decisions both apps share (no living beings in pictures, natural sounds only, no backend, no payment, English only for the first release) are in `../CLAUDE.md`. Work only inside this folder.

The plan is `openspec/changes/build-fruit-sharing/`. Continue it with `/opsx:apply build-fruit-sharing`.

## Layout

```
src/puzzle.ts *           makes the daily puzzles (plain TypeScript, tested)
src/Fruit.tsx *           the puzzle itself: dragging fruit, baskets that sink
src/scenery.ts *          all drawings, as SVG text
src/config.ts *           colours, sounds and scenery handed to GameApp
src/shared/app.tsx        GameApp: screens, saving, Android Back button
src/shared/progress.ts    stars, days, weeks, reading saved data (plain, tested)
src/shared/random.ts      dates and the random numbers behind the daily puzzles
src/shared/stage.tsx      the 400 x 760 board, Sprite, poses and movement
src/shared/{play,board,players,parents}.tsx   the screens
src/shared/sound.ts       expo-audio
tools/sounds.mjs          makes every sound from code (`npm run sounds`, needs ffmpeg)
design/index.html         the approved design, playable in a browser
```

`src/shared/` is this app's own copy. The other app has another copy, so the two can change without breaking each other. When you fix something there, tell the user, so the same fix can be made in the other app.

## Rules that are easy to break

- **Same date, same puzzles on every phone.** After release, changing `random.ts` or `puzzle.ts` changes everyone's puzzles.
- **Heavy fruit weighs 13 and light fruit 8.** They share no factor, so baskets hang level only when each has the same number of both kinds.
- **Never change `saveKey`** (`fruit-sharing.family`) or drop fields from the saved data after release. `readFamily` must accept old and damaged saves.
- **Drags use the finger's absolute position**, not the gesture's `translation`, which ignores the first movement and made quick swipes fall short.
- Draw on the 400 x 760 board. Scenery must run far outside it (about -600 to 1000) to fill tablets and tall phones.
- Colours in SVG text are written `var(--btn-ink)` and filled in by `paint()`. Real CSS does not work in react-native-svg.
- `com.deshibyte.fruitsharing` in `app.json` can change until the first Play Store upload, never after.

## Commands

```bash
npm start            # port 8082; scan the QR code with Expo Go
npm test
npm run typecheck
npm run lint
```

Expo SDK 58: read `https://docs.expo.dev/versions/v58.0.0/` before using an Expo API. Add packages with `npx expo install`, and run `npx expo install --check` after: a version that differs from Expo Go can crash the app on opening. The web build is only for testing.
