# Two Plates

A calorie and workout tracker for your phone. No account needed, no build step: plain HTML, CSS and JavaScript.

- Food log with calories and macros, barcode scanner, quick add, your own foods
- Workout log with routines, last-time numbers, rest timer, personal bests, your own exercises, and past workouts you can edit
- Cardio machines with speed, incline, distance, level and calories
- Runs and swims with a stopwatch, pace and weekly distance
- Body weight, one-rep-max and weekly charts
- Beginner, intermediate and advanced splits. New people answer up to three optional questions to get one, then see a short tour. Both are in Settings too
- Works offline once opened; data stays on the phone, with a backup file and an optional automatic online backup in Settings

## Put it online
In this repository: Settings > Pages > Deploy from a branch > `main`, `/ (root)` > Save.
Open the link on your phone, then Share > Add to Home Screen.

## Test before release
`test/` is a full copy of the app that only tester accounts can switch to (Settings > Version). `TESTERS` in `friends.js` lists their account IDs.
1. Every new idea or change goes in `test/` only, then push. Nobody on the live app sees it. (`test/sw.js` is not used by Test itself. It is the offline copy's code for the next release.)
2. Only once the owner has tried it and said to release it, run `sh release.sh`, then push. It copies `test/` over the live files and gives the offline copy in `sw.js` a new number. Live opens from that saved copy, so phones only get a change that went through `release.sh`.

The new name, Kilbo, and its logo stay in Test while `KILBO_READY` in `test/data.js` is `false`. Releases until then keep the name Two Plates. See `CLAUDE.md`.

## Friends
Optional Google login through Firebase. A display name and finished workouts are shared with friends you accept. Friends and groups (up to 12 people) can also send each other workouts (without weights), meals, splits, exercises and cheers, never free text. There are no phone notifications: the app looks for new ones when it is opened, every 3 minutes, and every 8 seconds while that list is open. In Test this is pretend and nothing is sent. `firestore.rules` holds the privacy rules: paste it into Firebase > Firestore > Rules > Publish after any change.

## Suggestions
Settings > Suggestions sends a message and a 1 to 5 urgency to the `suggestions` collection. It needs the same Google login. Only the owner's account (named in `firestore.rules`) can read them all, under Read suggestions, plus a read-only email login for Claude (`tools/read-suggestions.py`). In Test this is pretend. It needs the suggestions part of `firestore.rules` to be published.

## Automatic backup
Off until someone turns it on in Settings > Backup, with the same Google login. Everything in the app is packed into `users/{uid}/backup`, which only that login can read, apart from whoever can open the Firebase project. The test copy keeps its own, with a `t` in front of the names. It needs the backup part of `firestore.rules` to be published.

## Credits
`foods-au.txt` is a cleaned extract of [Open Food Facts](https://world.openfoodfacts.org), made available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/); barcode and online lookups use the same database. `foods-usda.txt` is from the USDA National Nutrient Database for Standard Reference, Release 28 (public domain). Barcode reader: zxing-wasm (MIT). Font: Lexend (OFL).
