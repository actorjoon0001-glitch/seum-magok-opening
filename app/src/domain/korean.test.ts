import { describe, expect, it } from 'vitest';
import { josa } from './korean';

describe('josa', () => {
  it('받침 유무에 따라 와/과', () => {
    expect(josa('주방', '과', '와')).toBe('주방과');
    expect(josa('데크', '과', '와')).toBe('데크와');
    expect(josa('침실2', '과', '와')).toBe('침실2와');
    expect(josa('침실3', '과', '와')).toBe('침실3과');
    expect(josa('침실5', '과', '와')).toBe('침실5와');
  });
});
