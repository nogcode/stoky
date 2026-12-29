#!/bin/bash
# Runs review.ts in the browser image `scripts/e2e-in-image.sh` builds, for the
# reason that script gives: the browsers come with the project, not the machine.
# Needs `bun install` in this checkout, and that image built once.
# With `--a11y` it runs a11y.ts instead, the part of WCAG that axe leaves out.
set -euo pipefail
cd "$(dirname "$0")/../../.."
pw="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' node_modules/@playwright/test/package.json | head -n 1)"

script=review.ts
[[ " $* " == *" --a11y "* ]] && script=a11y.ts

# Sixteen checkouts share one machine: two reviews at a time, the rest wait.
# The lock is held by this shell, so it goes when the review does.
until
  for slot in 1 2; do
    exec 9>"/tmp/stoky-design-review.$slot"
    flock -n 9 && break
  done
do sleep 2; done

exec docker run --rm --shm-size=1gb --network none \
  --user "$(id -u):$(id -g)" --env HOME=/tmp/home \
  --volume "$PWD:$PWD" --workdir "$PWD" \
  "stoky-e2e:pw${pw}-bun$(tr -d '[:space:]' < .bun-version)" \
  bun "docs/mockups/design-systems/$script" "$@"
