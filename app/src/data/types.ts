import type { Id, Plan } from '../domain/types';

export interface ProjectRecord {
  id: Id;
  name: string;
  customerName: string;
  memo: string;
  templateId?: string;
  plan: Plan;
  createdAt: string;
  updatedAt: string;
}

export type ProjectInput = Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: Id };

export interface SharedPlan {
  name: string;
  plan: Plan;
}

export interface User {
  id: string;
  email: string;
}

/** 저장소 공통 인터페이스 — 로컬/Supabase 를 같은 방식으로 쓴다 */
export interface Repository {
  readonly kind: 'local' | 'supabase';
  listProjects(): Promise<ProjectRecord[]>;
  getProject(id: Id): Promise<ProjectRecord | null>;
  saveProject(input: ProjectInput): Promise<ProjectRecord>;
  deleteProject(id: Id): Promise<void>;
  /** 보기 전용 공유 링크(앱 안 경로 #/... 부분) */
  createShareLink(project: ProjectRecord): Promise<string>;
  getShared(token: string): Promise<SharedPlan | null>;
}
