import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { muchaCount } from "../lib/mucha.ts";

test("무하풍 그림 수가 실제 파일과 같다", () => {
  const files = readdirSync(new URL("../public/mucha/", import.meta.url)).filter((f) => f.endsWith(".jpg"));
  assert.deepEqual(files.map((f) => parseInt(f, 10)).sort((a, b) => a - b), Array.from({ length: muchaCount }, (_, i) => i));
});
