#!/bin/sh
cd "$(dirname "$0")/.."
sh tests/run.sh tests/web-bank.js js/engine.js data/web.js
