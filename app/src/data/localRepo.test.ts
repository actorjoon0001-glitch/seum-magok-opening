import { describe, expect, it } from 'vitest';
import { LocalRepository } from './localRepo';
import { emptyPlan } from '../domain/defaults';

class MemoryStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, v); }
}

describe('LocalRepository', () => {
  it('저장 → 목록 → 수정 → 삭제', async () => {
    const repo = new LocalRepository(new MemoryStorage());
    const a = await repo.saveProject({ name: 'A', customerName: '홍길동', memo: '', plan: emptyPlan() });
    await new Promise((r) => setTimeout(r, 5));
    const b = await repo.saveProject({ name: 'B', customerName: '', memo: '', plan: emptyPlan() });
    expect((await repo.listProjects()).map((p) => p.name)).toEqual(['B', 'A']);

    await new Promise((r) => setTimeout(r, 5));
    const a2 = await repo.saveProject({ ...a, memo: '남향 선호' });
    expect(a2.id).toBe(a.id);
    expect(a2.createdAt).toBe(a.createdAt);
    expect((await repo.getProject(a.id))?.memo).toBe('남향 선호');
    expect((await repo.listProjects())[0].id).toBe(a.id);

    await repo.deleteProject(b.id);
    expect((await repo.listProjects()).map((p) => p.id)).toEqual([a.id]);
  });

  it('공유 링크는 고객명 없이 도면만', async () => {
    const repo = new LocalRepository(new MemoryStorage());
    const p = await repo.saveProject({ name: '모델 A', customerName: '홍길동', memo: '비밀', plan: emptyPlan() });
    const link = await repo.createShareLink(p);
    expect(link.startsWith('#/share/')).toBe(true);
    const shared = await repo.getShared(link.slice('#/share/'.length));
    expect(shared?.name).toBe('모델 A');
    expect(JSON.stringify(shared)).not.toContain('홍길동');
  });
});
