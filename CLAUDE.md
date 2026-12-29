# Two Plates

- Every new idea or change is made in `test/` first and pushed. Do not touch the live files in the root.
- Release only when the owner says so: `sh release.sh`, commit, push. See README, "Test before release".
- The app has no build step. Data lives in localStorage under `twoplates.v1` (`twoplates.test` in the test copy). Weights are stored in kg.
- Everything shared with friends must match `firestore.rules`.
