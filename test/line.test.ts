import assert from "node:assert/strict";
import { test } from "node:test";
import { deck } from "../lib/deck.ts";
import { lines } from "../lib/line.ts";

test("한 문장은 78장의 정방향과 역방향에 모두 있고, 짧고, 겹치지 않는다", () => {
  assert.equal(lines.length, 78);
  const all = lines.flat();
  assert.equal(new Set(all).size, 156);
  assert.ok(all.every((l) => l.length >= 10 && l.length <= 24 && /[.?]$/.test(l)), all.filter((l) => l.length < 10 || l.length > 24).join("\n"));
  // 바로 아래에 나오는 풀이와 같은 문장이면 두 번 읽게 된다.
  lines.forEach((pair, id) => pair.forEach((l, k) => assert.ok(!deck[id].text.all[k].includes(l), l)));
});
