#!/usr/bin/env bash
set -euo pipefail
artifact_dir="$(cd "$(dirname "$0")" && pwd)"
root="$(dirname "$artifact_dir")"
out="$root/Genius-Windows-Update-1.8.50-revised.zip"
cat "$artifact_dir"/Genius-Windows-Update-1.8.50-revised.zip.part* > "$out"
printf '11e0b660934d7b6d8af2e9c116a4735f9370132c163d6e1151ff3e4a862a4ace  %s\n' "$out" | sha256sum -c -
echo "Готово: $out"
