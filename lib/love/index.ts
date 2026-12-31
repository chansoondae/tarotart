import type { Draw } from "../reading.ts";
import type { LoveText, Situation } from "./text.ts";
import { aloneCore, aloneDeck } from "./alone.ts";
import { loveCups } from "./cups.ts";
import { majorA } from "./major-a.ts";
import { majorB } from "./major-b.ts";
import { lovePentacles } from "./pentacles.ts";
import { loveSwords } from "./swords.ts";
import { loveWands } from "./wands.ts";

export { summarizeLove } from "./summary.ts";

/** 카드 id 순서. lib/deck.ts와 같다. 글이 많아 화면에서는 연애운을 열 때만 불러온다. */
export const loveDeck: LoveText[] = [...majorA, ...majorB, ...loveWands, ...loveCups, ...loveSwords, ...lovePentacles];

const isAlone = (s: Situation) => s === "solo" || s === "after";

/** 자리(0 내 마음, 1 걸림돌, 2 조언)와 상황에 맞는 풀이 */
export function loveText(d: Draw, place: number, s: Situation): string {
  const t = loveDeck[d.id];
  if (place === 0) return t[s][d.reversed ? 1 : 0];
  if (isAlone(s)) return aloneDeck[d.id][place - 1];
  return place === 1 ? t.block : t.advice;
}

/** 카드의 핵심 한 줄 */
export const loveCore = (id: number, s: Situation): string => (isAlone(s) && aloneCore[id]) || loveDeck[id].core;
