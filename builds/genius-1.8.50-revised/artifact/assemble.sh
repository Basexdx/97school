#!/usr/bin/env bash
set -euo pipefail
artifact_dir="$(cd "$(dirname "$0")" && pwd)"
root="$(dirname "$artifact_dir")"
out="$root/Genius-Windows-Update-1.8.50-revised.zip"
cat "$artifact_dir"/Genius-Windows-Update-1.8.50-revised.zip.part* > "$out"
printf '5dd2e93b648e37572b40bb11cb7bf12520bf8c07fc26148b9c3e052d1e510553  %s\n' "$out" | sha256sum -c -
echo "Готово: $out"
