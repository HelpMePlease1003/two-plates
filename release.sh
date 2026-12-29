#!/bin/sh
# Make the tested version live: copy test/ over the live files and renew the offline copy.
set -e
cd "$(dirname "$0")"
cp -R test/. .
n=$(sed -n "s/^const C = 'two-plates-\([0-9]*\)';/\1/p" sw.js)
sed -i.bak "s/two-plates-$n'/two-plates-$((n + 1))'/" sw.js && rm sw.js.bak
echo "Live files updated, offline copy $((n + 1)). Now commit and push."
