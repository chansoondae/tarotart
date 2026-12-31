/** 연애운 전용 해석. 상황별 칸은 [정방향, 역방향]. */
export type Pair = [string, string];
export type Situation = "solo" | "some" | "couple" | "after";
export type LoveText = Record<Situation, Pair> & { core: string; block: string; advice: string };

// 순서: 핵심 한 줄, 솔로, 썸, 연애 중, 이별 후, 걸림돌 자리, 조언 자리.
export const love = (core: string, solo: Pair, some: Pair, couple: Pair, after: Pair, block: string, advice: string): LoveText =>
  ({ core, solo, some, couple, after, block, advice });
