import type { Topic } from "./card.ts";
import { deck, type Suit } from "./deck.ts";
import { questions, type Question } from "./life/questions.ts";
import type { Situation } from "./love/text.ts";
import { flowText } from "./tone.ts";

export type Draw = { id: number; reversed: boolean };
export type Spread = "one" | "three" | "love" | "life";

export const topics: { id: Topic; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "love", label: "연애" },
  { id: "work", label: "일" },
  { id: "money", label: "금전" },
];

export const positions = [
  { label: "과거", lead: "지금의 바탕이 된 흐름이에요." },
  { label: "현재", lead: "지금 한가운데에 있는 기운이에요." },
  { label: "미래", lead: "이대로 이어질 때 다가올 흐름이에요." },
];

export const situations: { id: Situation; label: string; hint: string }[] = [
  { id: "solo", label: "솔로", hint: "새로운 인연이 궁금해요" },
  { id: "some", label: "썸", hint: "그 사람과의 사이가 궁금해요" },
  { id: "couple", label: "연애 중", hint: "우리 관계를 돌아보고 싶어요" },
  { id: "after", label: "이별 후", hint: "마음을 정리하고 싶어요" },
];

export const lovePositions = [
  { label: "내 마음", lead: "지금 사랑 앞에 선 나의 모습이에요.", reversed: "" },
  { label: "걸림돌", lead: "사랑이 흐르는 길을 막고 있는 것이에요.", reversed: "역방향이라 이미 풀리기 시작했거나, 겉으로 잘 드러나지 않는 걸림돌일 수 있어요." },
  { label: "조언", lead: "지금 나에게 도움이 되는 태도예요.", reversed: "역방향이라 지금은 이 조언이 조금 어렵게 느껴질 수 있어요. 할 수 있는 만큼만 해도 괜찮아요." },
];

/** 0 이상 max 미만의 치우침 없는 난수 */
function randomInt(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % max;
}

export function shuffle(): Draw[] {
  const cards = deck.map((c) => ({ id: c.id, reversed: randomInt(2) === 1 }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/** 사용자의 현지 날짜. 자정이 지나면 오늘의 카드를 새로 뽑을 수 있다. */
export function localDate(d = new Date()): string {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

export function isDraw(v: unknown): v is Draw {
  const d = v as Draw | null;
  return !!d && Number.isInteger(d.id) && d.id >= 0 && d.id < deck.length && typeof d.reversed === "boolean";
}

/** 공유 주소: ?c=0,45r,12&t=love (r은 역방향). 연애운은 t 대신 l=상황, 질문은 q=질문. */
export function encode(draws: Draw[], topic: Topic, situation?: Situation, question?: string): string {
  return `?c=${draws.map((d) => d.id + (d.reversed ? "r" : "")).join(",")}&${question ? `q=${question}` : situation ? `l=${situation}` : `t=${topic}`}`;
}

export function decode(search: string): { draws: Draw[]; topic: Topic; situation?: Situation; question?: Question } | null {
  const q = new URLSearchParams(search);
  const parts = (q.get("c") ?? "").split(",");
  if (parts.length !== 1 && parts.length !== 3) return null;
  if (!parts.every((p) => /^\d{1,2}r?$/.test(p))) return null;
  const draws = parts.map((p) => ({ id: parseInt(p, 10), reversed: p.endsWith("r") }));
  if (!draws.every(isDraw) || new Set(draws.map((d) => d.id)).size !== draws.length) return null;
  const topic = topics.find((t) => t.id === q.get("t"))?.id ?? "all";
  const question = draws.length === 3 ? questions.find((x) => x.id === q.get("q")) : undefined;
  if (question) return { draws, topic, question };
  const situation = draws.length === 3 ? situations.find((s) => s.id === q.get("l"))?.id : undefined;
  return situation ? { draws, topic, situation } : { draws, topic };
}

const suitMood: Record<Suit, string> = {
  wands: "완드가 많아 열정과 행동이 이야기를 이끌어요. 힘을 쏟을 곳 하나를 고르면 좋아요.",
  cups: "컵이 많아 감정과 관계가 중심에 있어요. 마음을 표현할수록 풀려요.",
  swords: "소드가 많아 생각과 말이 중심에 있어요. 걱정과 사실을 나눠보세요.",
  pentacles: "펜타클이 많아 현실적인 기반이 중요해요. 작아도 꾸준한 쪽을 고르세요.",
};

/** 세 장을 함께 볼 때의 한 단락. 흐름은 역방향의 개수가 아니라 카드 뜻의 밝기(tone.ts)로 정한다. */
export function summarize(draws: Draw[]): string[] {
  const cards = draws.map((d) => deck[d.id]);
  const word = (d: Draw) => deck[d.id].keywords[d.reversed ? 1 : 0].split(", ")[0];
  const [past, now, future] = draws.map(word);
  const out: string[] = [];
  const majors = cards.filter((c) => !c.suit).length;
  if (majors >= 2) out.push("큰 전환을 뜻하는 메이저 카드가 여럿 나왔어요. 오래 기억에 남을 시기일 수 있어요.");
  for (const suit of Object.keys(suitMood) as Suit[])
    if (cards.filter((c) => c.suit === suit).length >= 2) out.push(suitMood[suit]);
  if (!out.length) out.push("서로 다른 기운이 골고루 나왔어요. 한 가지에 치우치지 말고 여러 면을 함께 살펴보세요.");

  out.unshift(`‘${past}’에서 시작해 지금은 ‘${now}’에 서 있고, ‘${future}’ 쪽으로 이어지는 이야기예요.`);
  out.push(...flowText(draws));
  if (draws.every((d) => d.reversed)) out.push("세 장 모두 역방향이라 겉으로 드러나는 일보다 마음 안에서 일어나는 변화가 더 클 수 있어요.");
  return out;
}
