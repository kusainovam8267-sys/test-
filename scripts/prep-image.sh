#!/usr/bin/env bash
# Подготовка картинки карточки: обрезка белых полей, квадрат 800×800 на белом, JPEG.
# Использование: scripts/prep-image.sh <вход> <категория> <id>
set -euo pipefail
in="$1"; cat="$2"; id="$3"
out="public/images/$cat/$id.jpg"
mkdir -p "public/images/$cat"
ffmpeg -loglevel error -y -i "$in" \
  -vf "scale=720:720:force_original_aspect_ratio=decrease,pad=800:800:(ow-iw)/2:(oh-ih)/2:color=white" \
  -q:v 3 "$out"
echo "$out"
