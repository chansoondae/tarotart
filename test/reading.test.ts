import assert from "node:assert/strict";
import { test } from "node:test";
import { deck } from "../lib/deck.ts";
import { lifeSummary } from "../lib/life/summary.ts";
import { lifeDeck, lifeText, summarizeLife } from "../lib/life/index.ts";
import { questions, themes } from "../lib/life/questions.ts";
import { aloneDeck } from "../lib/love/alone.ts";
import { loveSummary } from "../lib/love/summary.ts";
import { loveCore, loveDeck, loveText, summarizeLove } from "../lib/love/index.ts";
import { decode, encode, localDate, shuffle, situations, summarize } from "../lib/reading.ts";
import { tones, toneOf } from "../lib/tone.ts";

test("덱은 78장이고 모든 해석이 채워져 있다", () => {
  assert.equal(deck.length, 78);
  assert.equal(deck.filter((c) => !c.suit).length, 22);
  for (const s of ["wands", "cups", "swords", "pentacles"]) assert.equal(deck.filter((c) => c.suit === s).length, 14);
  deck.forEach((c, i) => assert.equal(c.id, i));
  assert.equal(new Set(deck.map((c) => c.ko)).size, 78);
  assert.equal(new Set(deck.map((c) => c.en)).size, 78);
  const texts = deck.flatMap((c) => Object.values(c.text).flat());
  assert.equal(texts.length, 78 * 8);
  assert.ok(texts.every((t) => t.length > 15));
  assert.equal(new Set(texts).size, texts.length, "중복된 해석 문구");
});

test("섞어도 78장이 한 번씩만 있고 첫 장이 고르게 나온다", () => {
  const first = new Array(78).fill(0);
  let reversed = 0;
  const n = 7800;
  for (let i = 0; i < n; i++) {
    const s = shuffle();
    if (i < 50) assert.equal(new Set(s.map((d) => d.id)).size, 78);
    first[s[0].id]++;
    if (s[0].reversed) reversed++;
  }
  assert.ok(Math.min(...first) > 45 && Math.max(...first) < 165);
  assert.ok(Math.abs(reversed / n - 0.5) < 0.04);
});

test("공유 주소를 되돌리고 잘못된 주소는 거른다", () => {
  const draws = [{ id: 0, reversed: false }, { id: 77, reversed: true }, { id: 12, reversed: false }];
  assert.deepEqual(decode(encode(draws, "love")), { draws, topic: "love" });
  for (const bad of ["", "?c=", "?c=78", "?c=1,2", "?c=1,1,2", "?c=a", "?c=1,2r,1r"]) assert.equal(decode(bad), null, bad);
  assert.equal(decode("?c=3&t=x")?.topic, "all");
});

test("날짜는 현지 기준이고 종합 풀이는 항상 나온다", () => {
  assert.equal(localDate(new Date(2026, 0, 5, 0, 1)), "2026-01-05");
  for (let i = 0; i < 500; i++) assert.ok(summarize(shuffle().slice(0, 3)).length >= 2);
});

test("연애운은 78장 모두 상황별로 채워져 있고 겹치지 않는다", () => {
  assert.equal(loveDeck.length, 78);
  const long = loveDeck.flatMap((c) => situations.flatMap((s) => c[s.id]));
  assert.equal(long.length, 78 * 8);
  assert.ok(long.every((t) => t.length >= 110));
  const all = [...long, ...loveDeck.flatMap((c) => [c.core, c.block, c.advice])];
  assert.equal(new Set(all).size, all.length, "중복된 연애운 문구");
  for (let i = 0; i < 500; i++) assert.ok(summarizeLove(shuffle().slice(0, 3)).every((s) => !s.includes("undefined")));
});

test("연애운 공유 주소는 상황을 기억한다", () => {
  const draws = [{ id: 40, reversed: false }, { id: 9, reversed: true }, { id: 6, reversed: false }];
  assert.deepEqual(decode(encode(draws, "all", "some")), { draws, topic: "all", situation: "some" });
  assert.equal(decode("?c=1,2,3&l=x")?.situation, undefined);
  assert.equal(decode("?c=1&l=solo")?.situation, undefined);
});

test("솔로와 이별 후의 걸림돌, 조언은 상대가 있다고 가정하지 않는다", () => {
  assert.equal(aloneDeck.length, 78);
  assert.equal(new Set(aloneDeck.flat()).size, 156);
  assert.equal(loveSummary.length, 78);
  assert.equal(new Set(loveSummary.flat()).size, 312);
  for (const t of loveSummary.flat()) assert.doesNotMatch(t, /상대|두 사람|연인|우리/);
  for (const c of deck) assert.doesNotMatch(loveCore(c.id, "after"), /상대|두 사람|함께 달릴/, c.ko);
  for (const c of deck) for (const place of [1, 2]) {
    const d = { id: c.id, reversed: false };
    for (const s of ["solo", "after"] as const) assert.doesNotMatch(loveText(d, place, s), /상대|두 사람|연인|우리/, c.ko);
    assert.equal(loveText(d, place, "some"), place === 1 ? loveDeck[c.id].block : loveDeck[c.id].advice);
  }
});

test("나를 위한 질문은 세 주제 모두 78장이 채워져 있고 겹치지 않는다", () => {
  const all = themes.flatMap((t) => {
    assert.equal(lifeDeck[t.id].length, 78, t.label);
    assert.equal(questions.filter((q) => q.theme === t.id).length, 6, t.label);
    return lifeDeck[t.id].flat();
  }).concat(lifeDeck.inlaw.flat());
  assert.equal(all.length, 78 * 5 * 4);
  assert.ok(all.every((t) => t.length >= 13));
  assert.equal(new Set(all).size, all.length, "중복된 문구");
  assert.equal(new Set(questions.map((q) => q.id)).size, 18);
  const d = { id: 5, reversed: true };
  const read = (id: string) => [0, 1, 2].map((i) => lifeText(d, i, questions.find((q) => q.id === id)!));
  assert.deepEqual(read("child1"), lifeDeck.child[5].slice(2));
  assert.deepEqual(read("child6"), lifeDeck.inlaw[5].slice(2));
});

test("질문 공유 주소는 고른 질문을 기억한다", () => {
  const draws = [{ id: 40, reversed: false }, { id: 9, reversed: true }, { id: 6, reversed: false }];
  for (const question of questions) assert.deepEqual(decode(encode(draws, "all", undefined, question.id)), { draws, topic: "all", question });
  assert.equal(decode("?c=1,2,3&q=x")?.question, undefined);
  assert.equal(decode("?c=1&q=child1")?.question, undefined);
});

test("질문의 종합 풀이는 위의 카드 풀이와 같은 글에서 나온다", () => {
  assert.equal(lifeSummary.length, 78);
  assert.ok(lifeSummary.every((r) => r.length === 6 && r.every((t) => /[가-힣]$/.test(t))));
  for (const [i] of lifeSummary[0].entries()) assert.equal(new Set(lifeSummary.map((r) => r[i])).size, 78, `${i}번째 칸 중복`);
  for (const q of questions) for (const c of deck) {
    const d = { id: c.id, reversed: false };
    const [first, last] = summarizeLife([d, d, d], q);
    assert.doesNotMatch(first + last, /undefined/);
    assert.ok(lifeText(d, 2, q).startsWith(last.slice("오늘은 이것 하나만 기억해 주세요. ".length)));
  }
});

test("세 장 종합 풀이의 흐름은 카드 뜻과 어긋나지 않는다", () => {
  assert.equal(tones.length, 78);
  const read = (...names: string[]) => summarize(names.map((n) => {
    const id = deck.findIndex((c) => c.en === n.replace("-", ""));
    assert.ok(id >= 0, n);
    return { id, reversed: n.startsWith("-") };
  })).join(" ");
  const smooth = /막힘없이/, better = /밝은 쪽으로|밝아지는/;
  assert.doesNotMatch(read("Three of Swords", "Ten of Swords", "The Tower"), smooth);
  assert.doesNotMatch(read("-The Sun", "The Star", "Ten of Swords"), better);
  assert.match(read("Ten of Swords", "The Sun", "-The Devil"), better);
  assert.match(read("The Sun", "The Star", "The World"), smooth);
  for (const a of deck) for (const c of deck) for (const [ra, rc] of [[false, false], [false, true], [true, false], [true, true]]) {
    if (a.id === c.id) continue;
    const b = deck.find((x) => x.id !== a.id && x.id !== c.id)!;
    const draws = [{ id: a.id, reversed: ra }, { id: b.id, reversed: false }, { id: c.id, reversed: rc }];
    const text = summarize(draws).join(" ");
    assert.doesNotMatch(text, /undefined/);
    assert.equal(better.test(text), toneOf(draws[2]) === 1 && toneOf(draws[0]) < 1);
    assert.equal(smooth.test(text), draws.every((d) => toneOf(d) === 1));
  }
});
