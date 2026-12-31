// mucha/og.html을 찍어 링크 미리보기 그림(app/opengraph-image.jpg, 1200x630)을, app/icon.svg로 휴대폰 홈 화면 아이콘을 만든다.
// 사용법: node mucha/og.mjs   (Mac용 Chrome과 인터넷 연결이 필요하다. 글꼴을 구글에서 받는다)
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import sharp from "sharp";

const here = new URL(".", import.meta.url).pathname;
const app = here + "../app/";
const tmp = mkdtempSync(tmpdir() + "/og-");
execFileSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--user-data-dir=${tmp}/profile`, "--hide-scrollbars", "--force-device-scale-factor=2",
  "--window-size=1200,630", "--virtual-time-budget=8000", `--screenshot=${tmp}/og.png`, `file://${here}og.html`,
], { stdio: "ignore", timeout: 60000 });
await sharp(`${tmp}/og.png`).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile(app + "opengraph-image.jpg");
// 아이폰이 모서리를 직접 둥글게 자르므로 바탕을 꽉 채운다.
await sharp(readFileSync(app + "icon.svg"), { density: 288 }).resize(180, 180).flatten({ background: "#f6ecd8" }).png().toFile(app + "apple-icon.png");
rmSync(tmp, { recursive: true, force: true });
