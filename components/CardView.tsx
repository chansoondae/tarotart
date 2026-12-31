import { deck } from "@/lib/deck";
import { nameTop } from "@/lib/mucha";
import type { Draw } from "@/lib/reading";

export const imageOf = (id: number) => `/mucha/${id}.jpg`;

/** 뒷면은 180도 돌려도 똑같은 그림이다. 다르면 역방향인지 미리 알 수 있다. */
export function Back() {
  return <img src="/back.jpg" width={630} height={1120} alt="" />;
}

export function Front({ draw }: { draw: Draw }) {
  // 정적 내보내기에서는 next/image 최적화 서버가 없어 미리 줄여 둔 파일을 그대로 쓴다.
  return (
    <span className={draw.reversed ? "front reversed" : "front"}>
      <span className="face">
        <img src={imageOf(draw.id)} width={630} height={1120} alt="" loading="lazy" />
        <span className="name" style={{ top: nameTop(draw.id) }} aria-hidden="true">{deck[draw.id].ko}</span>
      </span>
    </span>
  );
}
