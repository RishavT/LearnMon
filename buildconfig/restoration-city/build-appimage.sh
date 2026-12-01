#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 3 || ! "$1" =~ ^city-v[0-9]+\.[0-9]+\.[0-9]+$ || $(uname -m) != x86_64 ]]; then
    printf 'Usage: %s city-vMAJOR.MINOR.PATCH VERIFIED_ARCHIVE OUTPUT_DIRECTORY\n' "$0" >&2
    exit 2
fi
tag=$1
archive=$(realpath -- "$2")
output=$(mkdir -p -- "$3" && cd -- "$3" && pwd)
script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT

name="LearnMon-City-${tag#city-}-linux-x64"
app="$work/LearnMon-City.AppDir"
mkdir -p "$app"
tar -xzf "$archive" --strip-components=1 -C "$app"
test -x "$app/runtime/node"
test -f "$app/game/host.mjs"
install -m 755 "$script_dir/AppRun" "$app/AppRun"
install -m 644 "$script_dir/desktop.mjs" "$app/desktop.mjs"
install -m 644 "$script_dir/city.desktop" "$app/learnmon-city.desktop"
install -m 644 "$script_dir/learnmon-city.png" "$app/learnmon-city.png"
ln -s learnmon-city.png "$app/.DirIcon"
export SOURCE_DATE_EPOCH
SOURCE_DATE_EPOCH=$(stat -c %Y "$app/game/host.mjs")
find "$app" -exec touch -h -d "@$SOURCE_DATE_EPOCH" {} +

curl -fsSL --retry 2 "https://github.com/AppImage/appimagetool/releases/download/1.9.1/appimagetool-x86_64.AppImage?download=$(date +%s)" -o "$work/appimagetool"
curl -fsSL --retry 2 "https://github.com/AppImage/type2-runtime/releases/download/20251108/runtime-x86_64?download=$(date +%s)" -o "$work/runtime"
(
    cd "$work"
    sha256sum --check <<'SUMS'
ed4ce84f0d9caff66f50bcca6ff6f35aae54ce8135408b3fa33abfc3cb384eb0  appimagetool
2fca8b443c92510f1483a883f60061ad09b46b978b2631c807cd873a47ec260d  runtime
SUMS
)
chmod 755 "$work/appimagetool"
image="$name.AppImage"
ARCH=x86_64 "$work/appimagetool" --appimage-extract-and-run \
    --no-appstream --runtime-file "$work/runtime" \
    --mksquashfs-opt -processors --mksquashfs-opt 4 "$app" "$output/$image"
chmod 755 "$output/$image"
(cd "$output" && sha256sum "$image" > "$image.sha256")
