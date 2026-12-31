#!/bin/sh
# Copy one plugin folder into its own repository, so it can be installed by URL.
# Usage: scripts/publish.sh <muse|elevenlabs|modelark> ["commit message"]
# Publishes what is committed on main. Bump "version" in package.json first.
set -eu
name="$1-usage"
message="${2:-Publish $name}"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git clone -q "https://github.com/desutha/openchamber-$name.git" "$work/repo"
git -C "$work/repo" rm -rqf --ignore-unmatch .
git archive "${REF:-main}:plugins/$name" | tar -x -C "$work/repo"
git -C "$work/repo" add -A
if git -C "$work/repo" diff --cached --quiet; then echo "$name is already up to date"; exit 0; fi
git -C "$work/repo" -c user.name="Darma Sutha" -c user.email="59266900+desutha@users.noreply.github.com" commit -qm "$message"
git -C "$work/repo" push -q origin HEAD:main
echo "$name published"
