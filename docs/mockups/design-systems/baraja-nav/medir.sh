#!/bin/bash
# The same ruler for every proposal; see medir.ts. Takes one of the two browser
# turns this machine has, like ../review.sh, and lets it go when it ends.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
pw="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' node_modules/@playwright/test/package.json | head -n 1)"
until for slot in 1 2; do exec 9>"/tmp/stoky-design-review.$slot"; flock -n 9 && break; done; do sleep 2; done
exec docker run --rm --shm-size=1gb --network none --user "$(id -u):$(id -g)" \
  --env HOME=/tmp/home --volume "$PWD:$PWD" --workdir "$PWD" \
  "stoky-e2e:pw${pw}-bun$(tr -d '[:space:]' < .bun-version)" \
  bun "docs/mockups/design-systems/baraja-nav/${GUION:-medir.ts}" "$@"
