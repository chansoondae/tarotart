import type { Draw } from "../reading.ts";
import { child } from "./child.ts";
import { couple } from "./couple.ts";
import { inlaw } from "./inlaw.ts";
import type { Question } from "./questions.ts";
import { second } from "./second.ts";
import { lifeSummary } from "./summary.ts";
import type { LifeText } from "./text.ts";

/** 주제별 78장과 며느리, 사위 78장. 글이 많아 화면에서는 질문을 열 때만 불러온다. */
export const lifeDeck = { second, child, couple, inlaw } satisfies Record<string, LifeText[]>;

/** lifeSummary에서 묶음별 걸림돌이 있는 칸 */
const blockAt = { second: 2, child: 3, couple: 4, inlaw: 5 } as const;

const deckOf = (q: Question) => q.deck ?? q.theme;

/** 카드의 핵심 한 줄 */
export const lifeCore = (d: Draw, q: Question): string => lifeDeck[deckOf(q)][d.id][0];

/** 자리(0 지금, 1 걸림돌, 2 해볼 일)에 맞는 풀이 */
export function lifeText(d: Draw, place: number, q: Question): string {
  const [, up, down, block, step] = lifeDeck[deckOf(q)][d.id];
  return place === 0 ? (d.reversed ? down : up) : place === 1 ? block : step;
}

/** 받침에 맞춰 조사를 고른다 */
const josa = (w: string, withFinal: string, without: string) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? withFinal : without);

/** 세 장을 하나로 잇는 풀이. 해볼 일은 카드 글의 첫 문장을 그대로 써서 위의 풀이와 어긋나지 않게 한다. */
export function summarizeLife([now, block, step]: Draw[], q: Question): string[] {
  return [
    `지금 이 이야기에는 ${josa(lifeSummary[now.id][now.reversed ? 1 : 0], "이", "가")} 있어요. 길을 막는 것은 ${josa(lifeSummary[block.id][blockAt[deckOf(q)]], "이에요", "예요")}.`,
    `오늘은 이것 하나만 기억해 주세요. ${lifeText(step, 2, q).split(/(?<=\.)\s/)[0]}`,
  ];
}
