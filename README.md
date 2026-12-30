# Two Plates

A calorie and workout tracker for your phone. No account needed, no build step: plain HTML, CSS and JavaScript.

- Food log with calories and macros, barcode scanner, quick add, your own foods
- Workout log with routines, last-time numbers, rest timer, personal bests, your own exercises, and past workouts you can edit
- Cardio machines with speed, incline, distance, level and calories
- Runs and swims with a stopwatch, pace and weekly distance
- Body weight, one-rep-max and weekly charts
- Works offline once opened; data stays on the phone, with backup and restore in Settings

## Put it online
In this repository: Settings > Pages > Deploy from a branch > `main`, `/ (root)` > Save.
Open the link on your phone, then Share > Add to Home Screen.

## Test before release
`test/` is a full copy of the app that only tester accounts can switch to (Settings > Version). `TESTERS` in `friends.js` lists their account IDs.
1. Every new idea or change goes in `test/` only, then push. Nobody on the live app sees it. (`sw.js` exists only in the live app.)
2. Only once the owner has tried it and said to release it, run `sh release.sh`, then push. It copies `test/` over the live files and renews the offline copy in `sw.js`.

## Friends
Optional Google login through Firebase. Only a display name and finished workouts are shared, with friends you accept. `firestore.rules` holds the privacy rules: paste it into Firebase > Firestore > Rules > Publish after any change.

## Credits
`foods-au.txt` is a cleaned extract of [Open Food Facts](https://world.openfoodfacts.org), made available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/); barcode and online lookups use the same database. `foods-usda.txt` is from the USDA National Nutrient Database for Standard Reference, Release 28 (public domain). Barcode reader: zxing-wasm (MIT). Font: Lexend (OFL).
