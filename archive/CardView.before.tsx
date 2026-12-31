import Art from "./Art";
import { deck } from "@/lib/deck";
import { hasMucha, nameTop } from "@/lib/mucha";
import type { Draw } from "@/lib/reading";

export type Style = "mucha" | "rws" | "new";

/** 카드 그림 파일 주소. 도형 그림은 파일이 없다. */
export const imageOf = (id: number, style: Style) =>
  style === "new" ? null : style === "mucha" && hasMucha(id) ? `/mucha/${id}.jpg` : `/cards/${id}.webp`;

/** 뒷면은 180도 돌려도 똑같은 그림이다. 다르면 역방향인지 미리 알 수 있다. */
export function Back() {
  return <img src="/back.jpg" width={630} height={1120} alt="" />;
}

export function Front({ draw, style }: { draw: Draw; style: Style }) {
  const card = deck[draw.id];
  // 정적 내보내기에서는 next/image 최적화 서버가 없어 미리 줄여 둔 파일을 그대로 쓴다.
  return (
    <span className={draw.reversed ? "front reversed" : "front"}>
      <span className="face">
        {style === "new" ? <Art card={card} />
          : style === "mucha" && hasMucha(draw.id) ? <>
            <img src={imageOf(draw.id, style)!} width={630} height={1120} alt="" loading="lazy" />
            <span className="name" style={{ top: nameTop(draw.id) }} aria-hidden="true">{card.ko}</span>
          </>
          : <img src={imageOf(draw.id, style)!} width={480} height={830} alt="" loading="lazy" />}
      </span>
    </span>
  );
}
