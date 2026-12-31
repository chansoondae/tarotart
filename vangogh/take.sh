#!/bin/zsh
# 사용법: ./take.sh "01 The Magician" "02 The High Priestess" ...
# 마지막으로 가져온 뒤에 받은 Gemini 이미지를 받은 순서대로 이 이름들로 옮긴다. 장수가 다르면 아무것도 옮기지 않는다.
cd "${0:A:h}" || exit 1
[ -e .last ] || { echo ".last 없음"; exit 1; }
fs=("${(@f)$(find ~/Downloads -maxdepth 1 -name 'Gemini_Generated_Image_*.png' -newer .last -exec stat -f '%B %N' {} + | sort -n | cut -d' ' -f2-)}")
[ -n "$fs[1]" ] && [ $#fs -eq $# ] || { echo "NOT saved: 받은 파일 ${#fs}, 이름 ${#}"; printf '%s\n' $fs; exit 1; }
for n in "$@"; do [ ! -e "$n.png" ] || { echo "이미 있음: $n"; exit 1; }; done
for i in {1..$#}; do mv -n "$fs[i]" "${@[i]}.png" && echo "saved ${@[i]}.png"; done
touch .last
