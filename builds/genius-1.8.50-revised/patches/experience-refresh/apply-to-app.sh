#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <extracted-app-directory>" >&2
  exit 2
fi

patch_dir="$(cd "$(dirname "$0")" && pwd)"
app_dir="$(cd "$1" && pwd)"
out_dir="$app_dir/out"
target="$out_dir/experience-refresh"

test -f "$out_dir/index.html"
mkdir -p "$target/places"
cp "$patch_dir/experience-refresh.css" "$patch_dir/experience-refresh.js" "$patch_dir/starfield-extension.svg" "$target/"
cp "$patch_dir"/places/*.svg "$target/places/"

if ! grep -q '/experience-refresh/experience-refresh.css' "$out_dir/index.html"; then
  perl -0pi -e 's#</head>#<link rel="stylesheet" href="/experience-refresh/experience-refresh.css"/><script src="/experience-refresh/experience-refresh.js" defer=""></script></head>#' "$out_dir/index.html"
fi

grep -q '/experience-refresh/experience-refresh.css' "$out_dir/index.html"
grep -q '/experience-refresh/experience-refresh.js' "$out_dir/index.html"
echo "Experience refresh applied to $app_dir"
