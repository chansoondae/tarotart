import type { CardText } from "./card.ts";
import { major } from "./major.ts";
import { cups, wands } from "./minor-a.ts";
import { pentacles, swords } from "./minor-b.ts";

export type Suit = "wands" | "cups" | "swords" | "pentacles";
/** rank: 메이저는 0~21, 마이너는 1~14 (11 시종, 12 기사, 13 여왕, 14 왕) */
export type Card = CardText & { id: number; suit: Suit | null; rank: number };

const minor = (list: CardText[], suit: Suit, start: number): Card[] =>
  list.map((c, i) => ({ ...c, id: start + i, suit, rank: i + 1 }));

export const deck: Card[] = [
  ...major.map((c, i) => ({ ...c, id: i, suit: null, rank: i })),
  ...minor(wands, "wands", 22),
  ...minor(cups, "cups", 36),
  ...minor(swords, "swords", 50),
  ...minor(pentacles, "pentacles", 64),
];
