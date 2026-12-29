#!/bin/bash
# Runs review.ts in the browser image `scripts/e2e-in-image.sh` builds, for the
# reason that script gives: the browsers come with the project, not the machine.
# Needs `bun install` in this checkout, and that image built once.
set -euo pipefail
cd "$(dirname "$0")/../../.."
pw="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' node_modules/@playwright/test/package.json | head -n 1)"
exec docker run --rm --shm-size=1gb --network none \
  --user "$(id -u):$(id -g)" --env HOME=/tmp/home \
  --volume "$PWD:$PWD" --workdir "$PWD" \
  "stoky-e2e:pw${pw}-bun$(tr -d '[:space:]' < .bun-version)" \
  bun docs/mockups/design-systems/review.ts "$@"
