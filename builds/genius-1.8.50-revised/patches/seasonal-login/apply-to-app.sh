#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <extracted-app-directory>" >&2
  exit 2
fi

patch_dir="$(cd "$(dirname "$0")" && pwd)"
app_dir="$(cd "$1" && pwd)"
out_dir="$app_dir/out"
target="$out_dir/seasonal-login"

test -f "$out_dir/index.html"
mkdir -p "$target/backgrounds"
cp "$patch_dir/seasonal-login.css" "$patch_dir/seasonal-login.js" "$target/"
cp "$patch_dir"/backgrounds/*.webp "$target/backgrounds/"

if ! grep -q '/seasonal-login/seasonal-login.css' "$out_dir/index.html"; then
  perl -0pi -e 's#<script src="/_next/static/chunks/0cz1d0mv5g_q7\.js" noModule=""></script></head>#<link rel="stylesheet" href="/seasonal-login/seasonal-login.css"/><script src="/seasonal-login/seasonal-login.js" defer=""></script><script src="/_next/static/chunks/0cz1d0mv5g_q7.js" noModule=""></script></head>#' "$out_dir/index.html"
fi

grep -q '/seasonal-login/seasonal-login.js' "$out_dir/index.html"
echo "Seasonal login patch applied to $app_dir"

