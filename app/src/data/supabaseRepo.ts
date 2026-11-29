import type { SupabaseClient } from '@supabase/supabase-js';
import type { Id, Plan } from '../domain/types';
import type { ProjectInput, ProjectRecord, Repository } from './types';

interface Row {
  id: string;
  name: string;
  customer_name: string;
  memo: string;
  template_id: string | null;
  plan: Plan;
  share_token: string | null;
  created_at: string;
  updated_at: string;
}

const toRecord = (r: Row): ProjectRecord => ({
  id: r.id,
  name: r.name,
  customerName: r.customer_name,
  memo: r.memo,
  templateId: r.template_id ?? undefined,
  plan: r.plan,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** Supabase(Postgres) 저장. 테이블·권한은 supabase/schema.sql 참고 */
export class SupabaseRepository implements Repository {
  readonly kind = 'supabase' as const;

  constructor(private db: SupabaseClient) {}

  async listProjects(): Promise<ProjectRecord[]> {
    const { data, error } = await this.db.from('projects').select('*').order('updated_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data as Row[]).map(toRecord);
  }

  async getProject(id: Id): Promise<ProjectRecord | null> {
    const { data, error } = await this.db.from('projects').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toRecord(data as Row) : null;
  }

  async saveProject(p: ProjectInput): Promise<ProjectRecord> {
    const row = {
      name: p.name,
      customer_name: p.customerName,
      memo: p.memo,
      template_id: p.templateId ?? null,
      plan: p.plan,
    };
    // 로컬 id(prj_…)는 uuid 가 아니므로 새로 만든다
    const isUuid = !!p.id && /^[0-9a-f-]{36}$/i.test(p.id);
    const q = isUuid
      ? this.db.from('projects').update(row).eq('id', p.id!).select('*').single()
      : this.db.from('projects').insert(row).select('*').single();
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return toRecord(data as Row);
  }

  async deleteProject(id: Id): Promise<void> {
    const { error } = await this.db.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async createShareLink(p: ProjectRecord): Promise<string> {
    const { data: cur } = await this.db.from('projects').select('share_token').eq('id', p.id).single();
    let token = (cur as { share_token: string | null } | null)?.share_token;
    if (!token) {
      token = crypto.randomUUID();
      const { error } = await this.db.from('projects').update({ share_token: token }).eq('id', p.id);
      if (error) throw new Error(error.message);
    }
    return `#/view/${token}`;
  }

  async getShared(token: string) {
    const { data, error } = await this.db.rpc('get_shared_project', { token });
    if (error || !data || (Array.isArray(data) && data.length === 0)) return null;
    const row = (Array.isArray(data) ? data[0] : data) as { name: string; plan: Plan };
    return { name: row.name, plan: row.plan };
  }
}
