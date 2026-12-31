#!/bin/sh
set -eu
# Rebuild from the repository root after updating the research or model.
tmp=$(mktemp -d)
zip -qX "$tmp/methods.zip" src/life/*.js src/life/paint.ts src/life/life.wgsl src/chaos/systems.mjs src/nature/model.mjs research/life/*.mjs research/life/*.json research/life/Conditions.md research/life/Baseline.md -x '*.test.js'
mv "$tmp/methods.zip" research/life/release/methods.zip
rmdir "$tmp"
