#!/bin/sh
# Make the tested version live: copy test/ over the live files and renew the offline copy.
# Until KILBO_READY is true in test/data.js, Live keeps the name Two Plates and its own icons.
set -e
cd "$(dirname "$0")"
if grep -q '^const KILBO_READY = true;' test/data.js; then
  cp -R test/. .
else
  old=$(mktemp -d) && cp -R icons/. "$old" && cp -R test/. . && cp -R "$old"/. icons && rm -r "$old"
  sed -i.bak 's/Kilbo/Two Plates/g' index.html manifest.webmanifest && rm index.html.bak manifest.webmanifest.bak
  echo "Kilbo held back: Live keeps the Two Plates name and icons."
fi
n=$(sed -n "s/^const C = 'two-plates-\([0-9]*\)';/\1/p" sw.js)
sed -i.bak "s/two-plates-$n'/two-plates-$((n + 1))'/" sw.js && rm sw.js.bak
echo "Live files updated, offline copy $((n + 1)). Now commit and push."
