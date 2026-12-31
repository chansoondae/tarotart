export type Topic = "all" | "love" | "work" | "money";
/** [정방향, 역방향] */
export type Pair = [up: string, reversed: string];

export type CardText = {
  ko: string;
  en: string;
  keywords: Pair;
  text: Record<Topic, Pair>;
};

export function card(ko: string, en: string, keywords: Pair, all: Pair, love: Pair, work: Pair, money: Pair): CardText {
  return { ko, en, keywords, text: { all, love, work, money } };
}
