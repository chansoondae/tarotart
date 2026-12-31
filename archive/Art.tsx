import type { ReactNode } from "react";
import type { Card, Suit } from "@/lib/deck";

// 새로 그린 덱. 모든 그림은 200x346 좌표 안에 있고 아래 46은 이름 자리다.
const W = "#3b0d1f", P = "#ffe3d3", V = "#ff5a36", K = "#f3a6b5", D = "#7b2340";

const n1 = (n: number) => Math.round(n * 10) / 10;
function star(cx: number, cy: number, R: number, r: number, n: number) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2, d = i % 2 ? r : R;
    return `${n1(cx + d * Math.cos(a))},${n1(cy + d * Math.sin(a))}`;
  }).join(" ");
}
const Star = ({ x, y, R, r = R * 0.4, n = 5, c }: { x: number; y: number; R: number; r?: number; n?: number; c: string }) =>
  <polygon points={star(x, y, R, r, n)} fill={c} />;
const Moon = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) =>
  <path d={`M${x + r * 0.5} ${y - r * 0.87}A${r} ${r} 0 1 0 ${x + r * 0.5} ${y + r * 0.87}A${r * 0.9} ${r * 0.9} 0 0 1 ${x + r * 0.5} ${y - r * 0.87}Z`} fill={c} />;
const Line = ({ d, c, w = 5 }: { d: string; c: string; w?: number }) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Face = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 34})`}>
    <circle r="34" fill={P} />
    <Line d="M-19 -2q6 6 12 0M7 -2q6 6 12 0M0 0v10M-7 18q7 5 14 0" c={W} w={2.6} />
  </g>
);

function Glyph({ suit, x, y, s, a, b }: { suit: Suit; x: number; y: number; s: number; a: string; b: string }) {
  const shape = {
    wands: <><rect x="-3.5" y="-20" width="7" height="40" rx="3.5" fill={a} /><path d="M3 -9q9 -1 10 -10q-10 0 -10 10ZM-3 3q-9 -1 -10 -10q10 0 10 10Z" fill={b} /></>,
    cups: <><path d="M-13 -17H13Q13 5 0 5T-13 -17Z" fill={a} /><path d="M-2.5 4h5v9q7 1 8 6h-21q1 -5 8 -6Z" fill={a} /><ellipse cy="-17" rx="13" ry="3.6" fill={b} /></>,
    swords: <><path d="M0 -22L4 -15V8H-4V-15Z" fill={a} /><path d="M0 -22L4 -15V8H0Z" fill={b} /><rect x="-10" y="8" width="20" height="4" rx="2" fill={V} /><rect x="-2" y="12" width="4" height="9" rx="2" fill={V} /></>,
    pentacles: <><circle r="16" fill={a} /><circle r="12.5" fill="none" stroke={b} strokeWidth="1.6" /><Star x={0} y={0} R={10.5} c={b} /></>,
  }[suit];
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{shape}</g>;
}

const tones: Record<Suit, { bg: string; a: string; b: string; robe: string; hair: string }> = {
  wands: { bg: V, a: W, b: P, robe: D, hair: W },
  cups: { bg: K, a: V, b: W, robe: D, hair: W },
  swords: { bg: W, a: P, b: K, robe: D, hair: K },
  pentacles: { bg: D, a: V, b: P, robe: K, hair: W },
};
const rows: Record<number, number[]> = { 2: [1, 1], 3: [1, 2], 4: [2, 2], 5: [2, 1, 2], 6: [2, 2, 2], 7: [2, 3, 2], 8: [3, 2, 3], 9: [3, 3, 3], 10: [3, 4, 3] };

function Minor({ suit, rank }: { suit: Suit; rank: number }) {
  const t = tones[suit];
  if (rank === 1) return <><Star x={100} y={155} R={88} r={62} n={16} c={suit === "swords" ? D : W} /><Glyph suit={suit} x={100} y={155} s={3.4} a={suit === "wands" ? V : t.a} b={suit === "cups" ? P : t.b} /></>;
  if (rank <= 10) {
    const layout = rows[rank], gap = layout.length === 2 ? 116 : 88;
    return layout.flatMap((count, r) => Array.from({ length: count }, (_, i) => (
      <Glyph key={`${r}-${i}`} suit={suit} x={100 + (i - (count - 1) / 2) * (count === 2 ? 76 : count === 3 ? 56 : 45)}
        y={158 + (r - (layout.length - 1) / 2) * gap} s={rank < 4 ? 2.4 : rank < 7 ? 1.9 : 1.55} a={t.a} b={t.b} />
    )));
  }
  return (
    <>
      <circle cx="100" cy="128" r="76" fill={suit === "swords" ? V : W} opacity={suit === "swords" ? 1 : 0.22} />
      {rank === 13 && <path d="M58 122Q58 82 100 82T142 122L152 214H48Z" fill={t.hair} />}
      <path d="M22 300Q26 206 84 196H116Q174 206 178 300Z" fill={t.robe} />
      <path d="M84 196L100 232L116 196L112 168H88Z" fill={P} />
      <Face x={100} y={140} r={36} />
      {rank === 11 && <><path d="M62 126Q60 90 104 90Q140 92 138 126Q100 108 62 126Z" fill={t.hair} /><path d="M132 100Q160 90 164 58Q136 66 126 94Z" fill={P} /></>}
      {rank === 12 && <><path d="M62 146V122Q64 90 100 90T138 122V158L126 128H105V150H95V128H74L62 158Z" fill={t.hair} /><path d="M62 116H138V126H62Z" fill={suit === "wands" ? P : suit === "swords" ? D : V} /><path d="M100 92Q92 54 134 52Q164 56 160 92Q142 70 100 92Z" fill={t.robe} /></>}
      {rank === 13 && <path d="M64 114Q100 92 136 114L142 74L120 92L100 64L80 92L58 74Z" fill={P} stroke={W} strokeWidth="3" />}
      {rank === 14 && <><path d="M65 146Q66 200 100 206T135 146Q126 166 100 160T65 146Z" fill={t.hair} /><path d="M62 116H138V66L119 88L100 60L81 88L62 66Z" fill={P} stroke={W} strokeWidth="3" /></>}
      <Glyph suit={suit} x={150} y={236} s={2.1} a={suit === "wands" ? P : suit === "swords" ? P : t.a} b={suit === "wands" ? V : t.b} />
    </>
  );
}

const Pillar = ({ x, c }: { x: number; c: string }) => <path d={`M${x} 92h34v14h-5v180h5v14h-34v-14h5V106h-5Z`} fill={c} />;
const Tower = ({ x, y, c }: { x: number; y: number; c: string }) => <><path d={`M${x} ${y}h10v10h9v-10h10v10h9v-10h10V300h-48Z`} fill={c} /><rect x={x + 18} y={y + 34} width="12" height="22" rx="6" fill={V} /></>;

const majors: { bg: string; art: ReactNode }[] = [
  { bg: K, art: <><circle cx="146" cy="72" r="34" fill={V} /><path d="M0 214L84 196L118 222L106 300H0Z" fill={D} /><path d="M118 222L106 300H0V262Z" fill={W} /><Line d="M70 156L118 104" c={W} /><circle cx="122" cy="100" r="15" fill={P} /><path d="M50 200Q50 146 72 144T94 198Z" fill={V} /><Face x={72} y={126} r={17} /><Line d="M62 196V212M82 196L98 210" c={P} w={7} /></> },
  { bg: V, art: <><Line d="M100 62C72 30 44 62 72 74S128 30 144 56S116 88 100 62" c={P} w={7} /><Line d="M100 100V212" c={W} w={10} /><Star x={100} y={106} R={24} r={9} n={8} c={P} /><path d="M18 236H182V250H18Z" fill={W} /><path d="M32 250H168V300H32Z" fill={D} /><Glyph suit="cups" x={46} y={212} s={1.15} a={P} b={K} /><Glyph suit="pentacles" x={78} y={218} s={1} a={P} b={W} /><Glyph suit="swords" x={128} y={211} s={1.15} a={P} b={K} /><Glyph suit="wands" x={160} y={212} s={1.15} a={P} b={K} /></> },
  { bg: W, art: <><Pillar x={14} c={P} /><Pillar x={152} c={D} /><Moon x={96} y={66} r={27} c={V} /><path d="M58 300Q60 186 100 184T142 300Z" fill={K} /><path d="M72 206Q70 118 100 116T128 206Z" fill={D} /><Face x={100} y={154} r={25} /><rect x="78" y="232" width="44" height="26" rx="3" fill={P} /><Line d="M88 245H112" c={W} w={3} /></> },
  { bg: K, art: <><circle cx="100" cy="126" r="70" fill={V} /><path d="M30 300Q36 194 100 190T170 300Z" fill={D} /><path d="M66 130Q66 92 100 92T134 130L142 206H58Z" fill={W} /><Face x={100} y={140} r={30} /><Star x={100} y={86} R={11} c={P} /><Star x={72} y={97} R={9} c={P} /><Star x={128} y={97} R={9} c={P} /><path d="M100 272C64 246 82 222 100 238C118 222 136 246 100 272Z" fill={V} />{[22, 42, 158, 178].map((x) => <g key={x}><Line d={`M${x} 300V226`} c={P} w={3} /><ellipse cx={x} cy="222" rx="7" ry="18" fill={P} /></g>)}</> },
  { bg: D, art: <><path d="M26 300V84Q26 64 46 64T66 84H134Q134 64 154 64T174 84V300Z" fill={V} /><path d="M44 300Q46 202 100 198T156 300Z" fill={W} /><path d="M66 150Q66 214 100 220T134 150Z" fill={P} /><Face x={100} y={146} r={31} /><Line d="M78 172Q100 160 122 172" c={W} w={4} /><path d="M68 122H132V80L116 98L100 74L84 98L68 80Z" fill={K} /><Line d="M148 288V214" c={P} w={6} /><circle cx="148" cy="208" r="13" fill={P} /></> },
  { bg: P, art: <><Line d="M100 40V216M76 70H124M66 98H134M56 126H144" c={V} w={9} /><path d="M20 300Q26 224 100 220T180 300Z" fill={W} /><Line d="M62 206L128 286" c={K} w={7} /><Line d="M138 206L72 286" c={K} w={7} /><circle cx="56" cy="198" r="13" fill="none" stroke={K} strokeWidth="7" /><circle cx="144" cy="198" r="13" fill="none" stroke={K} strokeWidth="7" /></> },
  { bg: V, art: <><Star x={100} y={74} R={48} r={30} n={14} c={P} /><path d="M0 300Q6 206 62 204Q98 206 104 300Z" fill={W} /><path d="M96 300Q102 206 138 204Q194 206 200 300Z" fill={K} /><Face x={68} y={168} r={33} /><Face x={132} y={168} r={33} /><path d="M34 168Q34 128 70 134Q50 142 48 196Q34 190 34 168Z" fill={W} /><path d="M166 168Q166 128 130 134Q150 142 152 196Q166 190 166 168Z" fill={D} /><path d="M100 268C70 246 84 226 100 240C116 226 130 246 100 268Z" fill={P} /></> },
  { bg: K, art: <><path d="M34 104Q38 44 100 44T166 104Z" fill={W} />{[62, 100, 138].map((x) => <Star key={x} x={x} y={80} R={10} c={P} />)}<Line d="M42 104V200M158 104V200" c={W} w={6} /><Face x={100} y={138} r={25} /><path d="M58 200Q60 166 100 166T142 200Z" fill={V} /><path d="M26 192H174L160 256H40Z" fill={D} />{[48, 152].map((x) => <g key={x}><circle cx={x} cy="258" r="38" fill={W} /><circle cx={x} cy="258" r="29" fill={P} /><Line d={`M${x} 230V286M${x - 28} 258H${x + 28}M${x - 20} 238L${x + 20} 278M${x + 20} 238L${x - 20} 278`} c={W} w={4} /></g>)}</> },
  { bg: P, art: <><Line d="M100 50C76 24 54 50 76 62S124 24 142 46S118 76 100 50" c={W} w={6} /><Star x={100} y={178} R={92} r={68} n={14} c={V} /><circle cx="100" cy="180" r="56" fill={K} /><path d="M52 146Q42 116 72 126ZM148 146Q158 116 128 126Z" fill={D} /><Line d="M72 172q8 7 16 0M112 172q8 7 16 0" c={W} w={4} /><path d="M86 192H114L100 208Z" fill={W} /><Line d="M100 208V218Q88 230 78 218M100 218Q112 230 122 218" c={W} w={4} /></> },
  { bg: W, art: <><path d="M0 300L40 252L76 274L130 232L200 280V300Z" fill={D} /><path d="M42 300Q40 118 84 104Q122 116 122 300Z" fill={K} /><path d="M56 160Q56 112 86 106Q112 118 112 160Q84 190 56 160Z" fill={D} /><Face x={86} y={150} r={21} /><path d="M72 160Q74 210 88 214Q100 206 101 160Q86 172 72 160Z" fill={P} /><Line d="M34 116V300" c={V} w={6} /><Line d="M112 196L148 168" c={K} w={14} /><Star x={152} y={136} R={44} r={28} n={12} c={D} /><path d="M134 118H170L164 164H140Z" fill={P} /><Star x={152} y={142} R={16} r={7} n={6} c={V} /><Line d="M140 116Q152 94 164 116" c={P} w={4} /></> },
  { bg: V, art: <><circle cx="100" cy="160" r="84" fill={W} /><circle cx="100" cy="160" r="66" fill={P} /><Line d="M100 98V222M38 160H162M56 116L144 204M144 116L56 204" c={W} w={5} /><circle cx="100" cy="160" r="30" fill={V} /><Star x={100} y={160} R={20} r={8} n={8} c={P} />{[[100, 85], [175, 160], [100, 235], [25, 160]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill={K} />)}<path d="M80 60Q100 24 120 60L100 74Z" fill={W} /></> },
  { bg: K, art: <><path d="M100 34L111 56V230H89V56Z" fill={P} /><path d="M100 34L111 56V230H100Z" fill="#fff6f0" /><path d="M70 230H130V242H70Z" fill={V} /><path d="M94 242H106V278H94Z" fill={W} /><circle cx="100" cy="284" r="10" fill={V} /><Line d="M36 104H164" c={W} w={7} /><Line d="M36 104L16 184M36 104L56 184M164 104L144 184M164 104L184 184" c={W} w={3} /><path d="M10 184H62Q58 212 36 212T10 184ZM138 184H190Q186 212 164 212T138 184Z" fill={D} /></> },
  { bg: P, art: <><path d="M14 44H186V60H14Z" fill={D} /><path d="M24 44H40V300H24ZM160 44H176V300H160Z" fill={D} /><Line d="M100 60V104" c={W} w={5} /><Line d="M100 104V178" c={V} w={16} /><Line d="M100 168L134 140L100 122" c={V} w={13} /><path d="M72 162H128L122 222H78Z" fill={W} /><Line d="M78 178L62 214L92 224M122 178L138 214L108 224" c={W} w={11} /><Star x={100} y={250} R={46} r={34} n={14} c={K} /><g transform="rotate(180 100 248)"><Face x={100} y={248} r={26} /></g></> },
  { bg: W, art: <><path d="M44 212A56 56 0 0 1 156 212Z" fill={V} /><Line d="M100 142V120M58 164L44 148M142 164L156 148M36 200L16 192M164 200L184 192" c={V} w={5} /><path d="M0 212H200V300H0Z" fill={D} /><Line d="M0 236H200M20 260H180M50 284H150" c={W} w={3} /><Line d="M54 292L128 76" c={P} w={7} /><path d="M126 82Q88 40 26 72Q88 66 118 104Z" fill={K} /><Star x={150} y={252} R={24} r={14} n={5} c={P} /><circle cx="150" cy="252" r="7" fill={V} /></> },
  { bg: K, art: <><Star x={100} y={66} R={34} r={22} n={12} c={V} /><Line d="M58 128Q104 140 100 190T146 236" c={W} w={18} /><Line d="M58 128Q104 140 100 190T146 236" c={P} w={9} /><g transform="rotate(38 52 122)"><Glyph suit="cups" x={48} y={128} s={2} a={V} b={P} /></g><Glyph suit="cups" x={148} y={252} s={2.1} a={D} b={P} /><path d="M0 300Q30 262 60 284T104 300Z" fill={D} /></> },
  { bg: W, art: <><g transform="rotate(180 100 130)"><Star x={100} y={130} R={86} c={D} /></g><path d="M66 100Q28 88 34 36Q52 74 84 80ZM134 100Q172 88 166 36Q148 74 116 80Z" fill={P} /><path d="M58 122Q58 78 100 78T142 122Q138 176 100 194Q62 176 58 122Z" fill={V} /><Line d="M72 120L92 130M128 120L108 130M84 158Q100 170 116 158" c={W} w={5} /><g fill="none" stroke={K} strokeWidth="6">{[30, 58, 86, 114, 142, 170].map((x, i) => <ellipse key={x} cx={x} cy={240 + (i > 0 && i < 5 ? 12 : 0) + (i === 2 || i === 3 ? 6 : 0)} rx="18" ry="10" />)}</g></> },
  { bg: D, art: <><path d="M62 118H138L148 300H52Z" fill={P} /><path d="M100 118H138L148 300H100Z" fill={K} /><g transform="rotate(-20 90 90)"><path d="M54 104H142V72L124 86L100 60L76 86L54 72Z" fill={W} /></g><path d="M176 22L118 104L142 108L98 186L168 96L142 92Z" fill={V} /><rect x="76" y="196" width="16" height="30" rx="8" fill={W} /><rect x="110" y="236" width="16" height="30" rx="8" fill={W} /><path d="M56 170Q32 150 44 120Q50 138 60 136ZM144 214Q174 196 166 160Q156 180 142 176Z" fill={V} /></> },
  { bg: W, art: <><Star x={100} y={104} R={66} r={20} n={8} c={P} /><Star x={100} y={104} R={34} r={12} n={8} c={V} />{[[28, 52], [172, 52], [22, 130], [178, 130], [34, 196], [166, 196], [100, 200]].map(([x, y]) => <Star key={`${x}${y}`} x={x} y={y} R={12} r={4} n={8} c={K} />)}<path d="M0 238Q50 222 100 238T200 238V300H0Z" fill={D} /><Line d="M14 262Q36 252 58 262T102 262M96 284Q118 274 140 284T184 284" c={K} w={4} /></> },
  { bg: D, art: <><circle cx="100" cy="88" r="52" fill={P} /><path d="M100 36A52 52 0 0 1 100 140Q128 88 100 36Z" fill={K} /><Line d="M72 84q7 6 14 0M76 110q8 5 16 0" c={W} w={3} /><path d="M0 220Q60 194 100 214T200 214V300H0Z" fill={W} /><Tower x={8} y={158} c={K} /><Tower x={144} y={158} c={K} /><path d="M94 212Q116 232 92 250T116 300H76Q60 270 78 250T94 212Z" fill={V} />{[[72, 162], [100, 172], [128, 162]].map(([x, y]) => <path key={x} d={`M${x} ${y}q7 11 0 16q-7 -5 0 -16Z`} fill={V} />)}</> },
  { bg: P, art: <><Star x={100} y={124} R={94} r={62} n={16} c={V} /><circle cx="100" cy="124" r="54" fill={K} /><Line d="M74 118q8 7 16 0M110 118q8 7 16 0M100 122V136M84 146Q100 160 116 146" c={W} w={4} /><path d="M0 262H200V300H0Z" fill={W} />{[30, 76, 124, 170].map((x) => <g key={x}><Line d={`M${x} 290V250`} c={W} w={5} /><Star x={x} y={242} R={20} r={12} n={10} c={D} /><circle cx={x} cy="242" r="8" fill={P} /></g>)}</> },
  { bg: V, art: <><Star x={148} y={170} R={62} r={40} n={14} c={P} /><path d="M30 60L44 48L130 140Q152 140 174 154L138 194Q122 176 122 152Z" fill={W} /><ellipse cx="157" cy="175" rx="29" ry="13" transform="rotate(-48 157 175)" fill={D} /><path d="M0 250Q50 236 100 250T200 250V300H0Z" fill={D} />{[40, 88].map((x) => <g key={x}><Line d={`M${x - 8} 232L${x - 20} 196M${x + 8} 232L${x + 20} 196`} c={P} w={7} /><path d={`M${x - 14} 262Q${x - 14} 222 ${x} 222T${x + 14} 262Z`} fill={K} /><Face x={x} y={212} r={13} /></g>)}</> },
  { bg: K, art: <><ellipse cx="100" cy="158" rx="70" ry="112" fill={W} /><ellipse cx="100" cy="158" rx="54" ry="95" fill={V} /><g fill={P}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const a = (i * Math.PI) / 6; return <circle key={i} cx={n1(100 + 62 * Math.cos(a))} cy={n1(158 + 103.5 * Math.sin(a))} r="4.5" />; })}</g><circle cx="100" cy="158" r="42" fill={P} /><path d="M66 134Q86 122 102 136T134 134Q144 158 134 182Q112 170 100 184T72 188Q56 164 66 134Z" fill={D} /><Line d="M58 158H142M100 116V200" c={P} w={2} />{[[24, 40], [176, 40], [24, 276], [176, 276]].map(([x, y]) => <Star key={`${x}${y}`} x={x} y={y} R={17} r={7} n={4} c={W} />)}</> },
];

export default function Art({ card }: { card: Card }) {
  const { bg, art } = card.suit ? { bg: tones[card.suit].bg, art: <Minor suit={card.suit} rank={card.rank} /> } : majors[card.rank];
  return (
    <svg viewBox="0 0 200 346" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="346" fill={bg} />
      {art}
      <rect y="300" width="200" height="46" fill={P} />
      {bg === W && <rect x="2" y="2" width="196" height="342" rx="9" fill="none" stroke={P} strokeWidth="4" />}
      <text x="100" y="330" textAnchor="middle" fontSize="20" fontWeight="600" fill={W}>{card.ko}</text>
    </svg>
  );
}
