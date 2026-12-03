#!/usr/bin/env bash
set -euo pipefail
artifact_dir="$(cd "$(dirname "$0")" && pwd)"
root="$(dirname "$artifact_dir")"
out="$root/Genius-Windows-Update-1.8.50-revised.zip"
cat "$artifact_dir"/Genius-Windows-Update-1.8.50-revised.zip.part* > "$out"
printf '3dad4d39a8222a35319ac23db3a511869cca07284da2e22addcf5b3d43c99f81  %s\n' "$out" | sha256sum -c -
echo "Готово: $out"
