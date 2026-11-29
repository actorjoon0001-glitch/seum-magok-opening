import { newId } from '../domain/ids';
import type { Id } from '../domain/types';
import type { ProjectInput, ProjectRecord, Repository } from './types';
import { decodeShare, encodeShare } from './shareCodec';

const KEY = 'houseplan.projects.v1';

/** 이 기기 브라우저(localStorage)에 저장 */
export class LocalRepository implements Repository {
  readonly kind = 'local' as const;

  constructor(private storage: Storage = window.localStorage) {}

  private readAll(): Record<Id, ProjectRecord> {
    try {
      return JSON.parse(this.storage.getItem(KEY) ?? '{}');
    } catch {
      return {};
    }
  }

  private writeAll(all: Record<Id, ProjectRecord>) {
    try {
      this.storage.setItem(KEY, JSON.stringify(all));
    } catch {
      throw new Error('이 기기에 저장할 공간이 부족합니다. 오래된 프로젝트를 지워 주세요.');
    }
  }

  async listProjects(): Promise<ProjectRecord[]> {
    return Object.values(this.readAll()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getProject(id: Id): Promise<ProjectRecord | null> {
    return this.readAll()[id] ?? null;
  }

  async saveProject(input: ProjectInput): Promise<ProjectRecord> {
    const all = this.readAll();
    const now = new Date().toISOString();
    const prev = input.id ? all[input.id] : undefined;
    const rec: ProjectRecord = {
      ...input,
      id: prev?.id ?? input.id ?? newId('prj'),
      createdAt: prev?.createdAt ?? now,
      updatedAt: now,
    };
    all[rec.id] = rec;
    this.writeAll(all);
    return rec;
  }

  async deleteProject(id: Id): Promise<void> {
    const all = this.readAll();
    delete all[id];
    this.writeAll(all);
  }

  async createShareLink(p: ProjectRecord): Promise<string> {
    return `#/share/${await encodeShare({ name: p.name, plan: p.plan })}`;
  }

  async getShared(token: string) {
    return decodeShare(token);
  }
}
