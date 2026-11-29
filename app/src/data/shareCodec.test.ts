import { describe, expect, it } from 'vitest';
import { decodeShare, encodeShare } from './shareCodec';
import { TEMPLATES } from '../templates/catalog';

describe('공유 링크 인코딩', () => {
  it('왕복 변환이 같고, 링크 길이가 짧다', async () => {
    const plan = TEMPLATES.find((t) => t.id === 'country-30')!.createPlan();
    const token = await encodeShare({ name: '김고객 30평', plan });
    expect(token.startsWith('v1z.')).toBe(true);
    expect(token.length).toBeLessThan(JSON.stringify(plan).length / 2);
    const back = await decodeShare(token);
    expect(back).toEqual({ name: '김고객 30평', plan });
  });

  it('깨진 토큰은 null', async () => {
    expect(await decodeShare('v1z.@@@')).toBeNull();
    expect(await decodeShare('garbage')).toBeNull();
  });
});
