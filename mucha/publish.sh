#!/bin/zsh
# mucha/의 완성 카드를 앱에서 쓸 크기로 줄여 public/mucha/<id>.jpg에 넣는다. 그림을 바꾼 뒤 다시 실행한다.
cd "${0:A:h}" || exit 1
mkdir -p ../public/mucha
for f in [0-9][0-9]\ *.png; do
  out=../public/mucha/$((10#${f[1,2]})).jpg
  [ "$out" -nt "$f" ] || sips -s format jpeg -s formatOptions 82 -Z 1120 "$f" --out "$out" >/dev/null || echo "실패: $f"
done
echo "$(ls ../public/mucha/*.jpg | wc -l | tr -d ' ')장"
