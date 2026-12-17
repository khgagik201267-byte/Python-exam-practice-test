#!/bin/sh
# Runs a JS test file with the site scripts loaded, using macOS's built-in JavaScript engine.
# Usage: sh tests/run.sh tests/<file>.js [more site scripts...]
cd "$(dirname "$0")/.."
T="$1"; shift
{ echo 'var window = this; var console = { log: function(){} };'
  cat js/core.js js/i18n.js js/terminal.js "$@" 2>/dev/null
  cat "$T"; } > /tmp/acp-test-bundle.js
osascript -l JavaScript /tmp/acp-test-bundle.js
