#!/bin/sh
# Math bank check. Needs tests/vendor/katex.min.js (downloaded once, not committed).
cd "$(dirname "$0")/.."
[ -f tests/vendor/katex.min.js ] || curl -sf -o tests/vendor/katex.min.js https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js
{ echo 'var window = this; var self = this; var document = undefined; var console = { log: function(){} };'
  cat tests/vendor/katex.min.js
  echo ';'
  cat js/core.js js/i18n.js js/mathkit.js data/math-geo.js data/math-alg.js data/math.js tests/math-bank.js; } > /tmp/acp-math-test.js
osascript -l JavaScript /tmp/acp-math-test.js
