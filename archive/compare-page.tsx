import type { Metadata } from "next";
import Link from "next/link";
import { Front } from "@/components/CardView";
import { deck } from "@/lib/deck";
import { hasMucha, muchaCount } from "@/lib/mucha";

export const metadata: Metadata = { title: "카드 비교" };

const groups = [
  { name: "메이저", suit: null }, { name: "완드", suit: "wands" }, { name: "컵", suit: "cups" },
  { name: "소드", suit: "swords" }, { name: "펜타클", suit: "pentacles" },
];

export default function Compare() {
  return (
    <main className="compare">
      <h1>카드 그림 비교</h1>
      <p>왼쪽은 1909년 원판, 오른쪽은 알폰스 무하의 화풍을 참고해 AI로 만든 그림이에요. {deck.length}장 중 {muchaCount}장을 완성했어요.</p>
      <nav aria-label="카드 종류"><Link href="/">처음으로</Link>{groups.map((g) => <a key={g.name} href={`#${g.name}`}>{g.name}</a>)}</nav>
      {groups.map((g) => (
        <section key={g.name} id={g.name}>
          <h2>{g.name}</h2>
          <ul>
            {deck.filter((c) => c.suit === g.suit).map((c) => (
              <li key={c.id}>
                <div>
                  <Front draw={{ id: c.id, reversed: false }} style="rws" />
                  {hasMucha(c.id)
                    ? <span className="front"><img src={`/mucha/${c.id}.jpg`} width={630} height={1120} alt="" loading="lazy" /></span>
                    : <span className="front pending">준비 중</span>}
                </div>
                {c.ko}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
