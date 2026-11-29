let counter = 0;

/** 짧고 충돌 가능성이 낮은 id. 테스트에서 재현 가능하도록 접두사 + 시간 + 카운터. */
export function newId(prefix = 'id'): string {
  counter = (counter + 1) % 1_000_000;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}`;
}
