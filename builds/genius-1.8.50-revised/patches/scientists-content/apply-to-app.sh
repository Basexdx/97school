#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <extracted-app-directory>" >&2
  exit 2
fi

patch_dir="$(cd "$(dirname "$0")" && pwd)"
app_dir="$(cd "$1" && pwd)"
out_dir="$app_dir/out"
bundle="$(grep -l 'let De=\[' "$out_dir"/_next/static/chunks/*.js | head -n 1)"

test -f "$out_dir/index.html"
test -n "$bundle"

node "$patch_dir/enrich-bundle.mjs" "$bundle" "$patch_dir/scientists-50.json"

mkdir -p "$out_dir/scientists" "$out_dir/scientists-content"
cp "$patch_dir/placeholder.svg" "$out_dir/scientists/placeholder.svg"
cp "$patch_dir/scientists-content.css" "$out_dir/scientists-content/scientists-content.css"

# Reuse the verified Marie Curie portrait already shipped with the application.
if [[ -f "$out_dir/scientists/curie.webp" && ! -f "$out_dir/scientists/marie_curie.webp" ]]; then
  cp "$out_dir/scientists/curie.webp" "$out_dir/scientists/marie_curie.webp"
fi

if ! grep -q '/scientists-content/scientists-content.css' "$out_dir/index.html"; then
  perl -0pi -e 's#</head>#<link rel="stylesheet" href="/scientists-content/scientists-content.css"/></head>#' "$out_dir/index.html"
fi

grep -q '/scientists-content/scientists-content.css' "$out_dir/index.html"
grep -q 'Инженерные применения' "$bundle"
grep -q 'Пётр Капица' "$bundle"
echo "Scientists content patch applied to $app_dir"
