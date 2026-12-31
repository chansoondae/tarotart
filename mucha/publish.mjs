// mucha/의 완성 카드와 뒷면을 앱에서 쓸 크기(630x1120)와 용량으로 줄여 public/mucha/<id>.jpg에 넣는다. 뒷면은 public/back.jpg.
// 사용법: node mucha/publish.mjs   (sharp는 next와 함께 설치된다)
import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";

const here = new URL(".", import.meta.url).pathname;
const out = here + "../public/mucha";
const jpeg = { quality: 80, mozjpeg: true };
mkdirSync(out, { recursive: true });
const files = readdirSync(here).filter((f) => /^\d\d .*\.png$/.test(f));
await Promise.all(files.map((f) =>
  sharp(here + f).resize(630, 1120).jpeg(jpeg).toFile(`${out}/${parseInt(f, 10)}.jpg`)));
// 뒷면은 왼쪽 위 1/4을 상하좌우로 뒤집어 붙여, 180도 돌려도 똑같게 만든다.
const quarter = await sharp(await sharp(here + "back.png").resize(630, 1120).png().toBuffer()).extract({ left: 0, top: 0, width: 315, height: 560 }).png().toBuffer();
const flop = await sharp(quarter).flop().png().toBuffer();
await sharp({ create: { width: 630, height: 1120, channels: 3, background: "#fff" } }).composite([
  { input: quarter, left: 0, top: 0 }, { input: flop, left: 315, top: 0 },
  { input: await sharp(quarter).flip().png().toBuffer(), left: 0, top: 560 }, { input: await sharp(flop).flip().png().toBuffer(), left: 315, top: 560 },
]).jpeg(jpeg).toFile(here + "../public/back.jpg");
console.log(`${files.length}장`);
