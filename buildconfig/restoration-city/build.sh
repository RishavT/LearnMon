#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 || ! "$1" =~ ^city-v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    printf 'Usage: %s city-vMAJOR.MINOR.PATCH OUTPUT_DIRECTORY\n' "$0" >&2
    exit 2
fi
tag=$1
output=$(mkdir -p -- "$2" && cd -- "$2" && pwd)
script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
repo=$(git -C "$script_dir" rev-parse --show-toplevel)
source_dir="$repo/restoration-city"
test -f "$source_dir/host.mjs"
test -d "$source_dir/game"
test -f "$source_dir/web/index.html"
test -f "$source_dir/README.md"
test -f "$source_dir/ASSETS.md"

node_version=24.22.3
node_name="node-v$node_version-linux-x64"
archive="$node_name.tar.xz"
node_sha256=4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
if [[ -n ${CITY_NODE_ARCHIVE:-} ]]; then
    cp -- "$CITY_NODE_ARCHIVE" "$work/$archive"
else
    curl --fail --silent --show-error --location --retry 3 \
        "https://nodejs.org/dist/v$node_version/$archive" -o "$work/$archive"
fi
(
    cd -- "$work"
    printf '%s  %s\n' "$node_sha256" "$archive" | sha256sum -c -
    tar -xJf "$archive" "$node_name/bin/node" "$node_name/LICENSE"
)

name="LearnMon-City-${tag#city-}-linux-x64"
package="$work/$name"
mkdir -p -- "$package/runtime" "$package/game"
install -m 755 "$work/$node_name/bin/node" "$package/runtime/node"
install -m 644 "$work/$node_name/LICENSE" "$package/runtime/LICENSE"
install -m 755 "$script_dir/start-city" "$package/start-city"
install -m 644 "$repo/LICENSE" "$package/LICENSE"
install -m 644 "$source_dir/README.md" "$package/README.md"
install -m 644 "$source_dir/host.mjs" "$package/game/host.mjs"
cp -a -- "$source_dir/game" "$source_dir/web" "$package/game/"
install -m 644 "$source_dir/ASSETS.md" "$package/ASSETS.md"
chmod -R a+rX "$package"

timestamp=$(git -C "$repo" show -s --format=%ct HEAD)
tar --sort=name --owner=0 --group=0 --numeric-owner --mtime="@$timestamp" \
    -C "$work" -czf "$output/$name.tar.gz" "$name"
(
    cd -- "$output"
    sha256sum "$name.tar.gz" > SHA256SUMS
)
printf '%s\n' "$output/$name.tar.gz"
