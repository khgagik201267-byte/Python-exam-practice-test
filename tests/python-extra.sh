#!/bin/sh
# Runs the extra Python questions with real Python 3 (see tests/python-extra.py).
cd "$(dirname "$0")/.."
sh tests/run.sh tests/python-extra-dump.js data/python-extra.js > /tmp/acp-pyextra.json || exit 1
python3 -I tests/python-extra.py /tmp/acp-pyextra.json
