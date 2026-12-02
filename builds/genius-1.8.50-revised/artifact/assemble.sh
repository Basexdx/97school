#!/usr/bin/env bash
set -euo pipefail
artifact_dir="$(cd "$(dirname "$0")" && pwd)"
root="$(dirname "$artifact_dir")"
out="$root/Genius-Windows-Update-1.8.50-revised.zip"
cat "$artifact_dir"/Genius-Windows-Update-1.8.50-revised.zip.part* > "$out"
printf '1f62e1f12445447a916922020622cd08777514d58bf405981edde09a153fa096  %s\n' "$out" | sha256sum -c -
echo "Готово: $out"
