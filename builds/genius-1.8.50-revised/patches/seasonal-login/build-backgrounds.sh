#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 3 ]]; then
  echo "Usage: $0 <winter-spring-grid.png> <summer-autumn-grid.png> <output-directory>" >&2
  exit 2
fi

winter_spring="$1"
summer_autumn="$2"
output_dir="$3"
mkdir -p "$output_dir"
temp_dir="$(mktemp -d)"
trap 'rm -rf "$temp_dir"' EXIT

build_panel() {
  local source="$1"
  local panel_x="$2"
  local panel_y="$3"
  local panel_width="$4"
  local panel_height="$5"
  local output="$6"
  local clean_x=370
  local clean_width=$((panel_width - clean_x))

  convert "$source" -crop "${clean_width}x${panel_height}+$((panel_x + clean_x))+${panel_y}" +repage "$temp_dir/crop.png"
  convert "$temp_dir/crop.png" -flop -resize '780x1080!' -blur 0x5 "$temp_dir/left.png"
  convert "$temp_dir/crop.png" -resize '1240x1080!' "$temp_dir/right.png"
  convert -size 1240x1080 xc:black -fill white -draw 'rectangle 170,0 1239,1079' -blur 0x42 "$temp_dir/right-mask.png"
  convert "$temp_dir/right.png" "$temp_dir/right-mask.png" -alpha off -compose CopyOpacity -composite "$temp_dir/right-blended.png"
  convert -size 1920x1080 xc:'#041322' \
    "$temp_dir/left.png" -geometry +0+0 -composite \
    "$temp_dir/right-blended.png" -geometry +680+0 -composite \
    -strip -quality 84 "$output"
}

# The agreed reference sheets are 2x2 grids: season day/evening in each row.
build_panel "$winter_spring" 0 0 874 449 "$output_dir/winter-day.webp"
build_panel "$winter_spring" 874 0 874 449 "$output_dir/winter-evening.webp"
build_panel "$winter_spring" 0 450 874 449 "$output_dir/spring-day.webp"
build_panel "$winter_spring" 874 450 874 449 "$output_dir/spring-evening.webp"

build_panel "$summer_autumn" 0 0 873 450 "$output_dir/summer-day.webp"
build_panel "$summer_autumn" 873 0 873 450 "$output_dir/summer-evening.webp"
build_panel "$summer_autumn" 0 451 873 450 "$output_dir/autumn-day.webp"
build_panel "$summer_autumn" 873 451 873 450 "$output_dir/autumn-evening.webp"

