## 1. Ready to start (done on 2026-12-25)

- [x] 1.1 Make this folder with its own packages, settings and copy of the shared screens; check: `npm test` (progress), `npm run typecheck` and `npm run lint` pass
- [x] 1.2 Put the approved design in `design/`; check: `design/index.html` opens and plays in a browser

## 2. Puzzle rules

- [ ] 2.1 Write `src/puzzle.ts` with the daily puzzles from the design: baskets, kinds, amounts, tree places and the three kinds of start; check: the same date gives the same puzzles at any hour
- [ ] 2.2 Add the basket rules: how deep it hangs, where each fruit sits, how much it holds, and when the puzzle is solved; check: tests for uneven, level-but-unfinished and solved baskets
- [ ] 2.3 Write `test/puzzle.test.ts` over two years of dates; check: fruit always divides equally, no puzzle starts solved, every puzzle can be solved within the basket limits, no two fruits overlap on the tree, and every difference within the limits hangs at a different height

## 3. The puzzle screen

- [ ] 3.1 Write `src/scenery.ts` with the orchard, fruit, baskets, crates and gradients from the design; check: `npm run typecheck` passes and no animal, person, face or hand is drawn
- [ ] 3.2 Write `src/Fruit.tsx` with the fruit on the tree, the baskets in three layers, the ropes and the dotted line; check: pictures match `design/index.html` side by side for all three levels
- [ ] 3.3 Add dragging: tree to basket, basket to basket, and back to the tree; check: the fruit stays under the finger on a quick swipe, and a full basket sends the fruit back
- [ ] 3.4 Add tapping: fruit then basket, and a tap that sends fruit back to the tree; check: a whole puzzle can be solved with taps only
- [ ] 3.5 Make baskets and their fruit sink and rise together, with the basket, leaf and tap sounds; check: heaps stay inside their baskets in a slow-motion recording
- [ ] 3.6 Add `hint()` for fruit on the tree and for one basket too full; check: following only the dot solves a puzzle of each kind

## 4. The whole app

- [ ] 4.1 Write `src/config.ts`, `App.tsx` and `index.ts` with this app's colours, flower badges, crates for four children and leader board crates; check: all five screens match the design
- [ ] 4.2 Write `tools/play-test.cjs` for this puzzle, starting from the one in `../bridge-repair/tools/` (read it, do not change it), and add `playwright-core` and the `play-test` command; check: it plays all nine puzzles, wrong moves, two children, erasing, midnight and three screen sizes
- [ ] 4.3 Build the Android code with `npx expo export --platform android`; check: it finishes without errors, and `npx expo install --check` says the packages are up to date

## 5. Try it on a real phone

- [ ] 5.1 (you) Open the app in Expo Go with `npm start` and the QR code, and play one Easy, one Medium and one Hard puzzle; check: write down anything that feels slow, small, confusing or loud
- [ ] 5.2 (you) Listen to every sound; check: say for each one whether it is pleasant, natural and the right loudness
- [ ] 5.3 (you) If you can, let a child of 5 to 8 play without help; check: note where they stop or ask
- [ ] 5.4 Fix what 5.1 to 5.3 found; check: each point is fixed or answered, `npm test` and `npm run play-test` pass, and the user agrees on the phone
- [ ] 5.5 Check the phone's Back button on every screen, turning the screen off during a game, and an incoming call; check: Back goes one screen back and leaves the app from the first screen, sounds stop, and the puzzle is still there afterwards
- [ ] 5.6 Try the slowest phone available; check: dragging stays smooth and each puzzle opens in under half a second

## 6. Icon and opening picture

- [ ] 6.1 Draw three icon ideas (such as a hanging basket of fruit, two level baskets, or a pomegranate with a star) in one page and let the user choose; check: the user picks one, and it shows no animals, people, faces or hands
- [ ] 6.2 Write `tools/icons.mjs` to make the icon, the three Android layers and the opening picture from the chosen drawing, and add them to `app.json`; check: `npx expo-doctor` passes, and a test page shows the icon whole as a circle, a rounded square and in one colour

## 7. Store builds

- [ ] 7.1 (you) Confirm the app name "Fruit sharing" and the package name `com.deshibyte.fruitsharing`; check: written down as confirmed in `CLAUDE.md`, since the package name can never change after the first upload
- [ ] 7.2 Add `eas.json` with development, preview and production profiles, and `app.config.js` that blocks the internet permission for preview and production; check: `npx expo config --type introspect` with the production profile lists no internet, microphone, storage or advertising ID permission
- [ ] 7.3 (you) Sign in to Expo and run the preview build; check: a link to an APK appears
- [ ] 7.4 (you) Install the APK and play in flight mode; check: the app opens, saves, plays every sound and survives a phone restart
- [ ] 7.5 Run the app at 360 x 640, 360 x 800 and 800 x 1280; check: pictures of every screen show nothing cut off or hidden

## 8. Store page and privacy policy

- [ ] 8.1 Write the public privacy policy page with the same promises as the app; check: compared line by line with the text in `src/shared/parents.tsx`
- [ ] 8.2 (you) Choose where that page lives and which contact address it shows; check: the link opens in a private browser window
- [ ] 8.3 Write the store name, short text (80 characters) and full text (4,000 characters) in `store/listing/`; check: lengths are counted, and every sentence is true for the app
- [ ] 8.4 Make the 512 x 512 store icon, the 1024 x 500 banner and at least four real screenshots (an Easy puzzle, a Hard puzzle, level baskets, the leader board) in `store/`; check: sizes and formats match the current Play Console page, and the user approves them
- [ ] 8.5 Read Google's current rules for children's apps and prepare the answers for the target age, data safety, content rating and ads forms in `store/forms.md`; check: each answer names the part of the app that makes it true

## 9. Release

- [ ] 9.1 (you) Look in Play Console whether the account needs 12 testers for 14 days before release; check: written down in `store/forms.md`
- [ ] 9.2 (you) Run the production build and upload it to internal testing with the texts, pictures and forms; check: the app installs from the Play Store on your own phone
- [ ] 9.3 (you) Run the closed test if the account needs it; check: Play Console offers production access
- [ ] 9.4 Fix what testers and Google's automatic report find; check: no open crashes or warnings
- [ ] 9.5 (you) Release to everyone, first to a small share of phones; check: the store page is public and the app installs from it
