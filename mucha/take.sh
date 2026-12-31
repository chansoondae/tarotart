#!/bin/zsh
# 사용법: ./take.sh "22 Ace of Wands"
# 가장 최근 카드 이후에 받은 Gemini 이미지 1장을 이 폴더로 옮기고, 작은 미리보기를 /tmp/mucha_preview.png에 만든다.
cd "${0:A:h}" || exit 1
prev=$(ls -t [0-9][0-9]*.png | head -1)
f=$(find ~/Downloads -maxdepth 1 -name 'Gemini_Generated_Image_*.png' -newer "$prev")
echo "found: $f"
[ -n "$f" ] && [ $(echo "$f" | wc -l) -eq 1 ] && [ ! -e "$1.png" ] && mv -n "$f" "$1.png" && echo "saved $1.png" || { echo "NOT saved"; exit 1; }
sips -Z 700 "$1.png" --out /tmp/mucha_preview.png >/dev/null
sips -g pixelWidth -g pixelHeight "$1.png" | tail -2
