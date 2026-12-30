#!/bin/sh
# Fills in the version (from the files' contents) and the icon list. Run by the Dockerfile on a copy, not on the source.
set -e
cd "$1"
V=$(find . -type f | LC_ALL=C sort | xargs cat | sha1sum | cut -c1-10)
ICONS=$(ls assets/icons | sed "s|.*|'assets/icons/&'|" | paste -sd, -)
sed "s|__ICONS__|$ICONS|; s|__VERSION__|$V|" sw.js > sw.tmp && mv sw.tmp sw.js
sed "s|__VERSION__|$V|g" index.html > index.tmp && mv index.tmp index.html
chmod 644 sw.js index.html
