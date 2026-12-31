# 타로

오늘의 카드 1장, 과거·현재·미래 3장, 연애운, 나를 위한 질문 18가지를 뽑는 웹앱입니다. 서버와 AI 없이 동작합니다.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # 카드 데이터, 섞기, 공유 주소 검사
npm run build   # out/ 폴더에 정적 사이트 생성
```

- `lib/major.ts`, `lib/minor-a.ts`, `lib/minor-b.ts`: 카드 해석. 문구는 여기서 고칩니다.
- `lib/love/`: 연애운 해석 (상황 4가지, 걸림돌, 조언). 솔로와 이별 후의 걸림돌, 조언은 `alone.ts`, 세 장 종합 풀이는 `summary.ts`에 있습니다. 연애운을 열 때만 내려받습니다.
- `lib/life/`: 나를 위한 질문 (인생 2막, 자녀, 부부). 질문과 자리 이름은 `questions.ts`, 카드 글은 주제별 파일에 있습니다. 같은 주제의 질문은 카드 글을 함께 쓰고, 며느리와 사위 질문만 `inlaw.ts`를 따로 씁니다. 세 장 종합 풀이는 `summary.ts`에 있습니다.
- `lib/reading.ts`: 섞기, 세 장 종합 풀이, 공유 주소
- `lib/line.ts`: 카드마다 크게 보여주는 한 문장 (정방향, 역방향)
- `lib/tone.ts`: 카드별 밝기(정방향, 역방향)와 과거·현재·미래 흐름 문장. 카드 뜻을 바꾸면 함께 고칩니다.
- `public/mucha/`: 앱에서 쓰는 무하풍 그림(AI로 제작). `mucha/publish.mjs`로 `mucha/`의 완성본에서 만들고, 카드별 이름 위치는 `lib/mucha.ts`에 적습니다.
- `public/back.jpg`: 카드 뒷면. 180도 돌려도 똑같아야 합니다.
- `app/opengraph-image.jpg`: 링크를 보낼 때 나오는 미리보기 그림. `mucha/og.html`을 고치고 `node mucha/og.mjs`로 다시 만듭니다. 제목과 설명, 사이트 주소는 `app/layout.tsx`에 있습니다.
- 글꼴: 제목은 Diphylleia, 해설은 고운바탕 (`app/layout.tsx`)
- `archive/`: 앱에서 뺀 것들 (비교 화면, SVG 도형 덱, 1909년 원판 그림). 배포본에는 들어가지 않습니다.
- 오늘의 카드는 사용자의 브라우저에만 저장됩니다.

`archive/cards/`의 원판 그림: Pamela Colman Smith, 1909. 출처는 위키미디어 공용의
[Rider-Waite tarot deck (Roses & Lilies)](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies))이며
78장 모두 퍼블릭 도메인으로 표기돼 있습니다 (2026-12-30 확인). 480x830 WebP로 변환했습니다.
