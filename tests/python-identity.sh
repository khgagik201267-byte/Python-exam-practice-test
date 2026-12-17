#!/bin/sh
# Pulls the generator out of the old page and compares it with data/python.js, variant by variant.
cd "$(dirname "$0")/.."
OLD=/tmp/acp-old-python.js
{ echo 'var OLD_VARIANT = (function () {'
  sed -n '/\/\* ===== QUESTION BANK ===== \*\//,/^function variant(k){/p' pyexam.html | sed '$d'
  awk '/^function variant\(k\)\{/{f=1} f{print} f&&/^}/{exit}' pyexam.html
  echo 'return variant; })();'; } > "$OLD"
sh tests/run.sh tests/python-identity.js "$OLD" data/python.js
