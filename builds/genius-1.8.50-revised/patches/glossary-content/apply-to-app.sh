#!/usr/bin/env bash
set -euo pipefail
app_dir="$(cd "$1" && pwd)"; patch_dir="$(cd "$(dirname "$0")" && pwd)"; out="$app_dir/out"; target="$out/glossary-content"
mkdir -p "$target"; cp "$patch_dir"/{glossary-content.js,glossary-content.css,glossary-224.json} "$target/"
if ! grep -q '/glossary-content/glossary-content.js' "$out/index.html"; then
  perl -0pi -e 's#</head>#<link rel="stylesheet" href="/glossary-content/glossary-content.css"/><script src="/glossary-content/glossary-content.js" defer=""></script></head>#' "$out/index.html"
fi
grep -q '/glossary-content/glossary-content.js' "$out/index.html"; echo "Glossary patch applied"
