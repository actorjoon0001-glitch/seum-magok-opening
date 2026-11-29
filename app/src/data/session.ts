import { create } from 'zustand';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Repository, User } from './types';
import { LocalRepository } from './localRepo';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Supabase 설정(환경변수)이 있으면 클라우드, 없으면 이 기기 저장 */
export const cloudEnabled = !!(url && anonKey);

interface SessionState {
  ready: boolean;
  user: User | null;
  repo: Repository;
  init: () => Promise<void>;
  sendLoginLink: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

let client: SupabaseClient | null = null;

async function getClient(): Promise<SupabaseClient> {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(url!, anonKey!);
  }
  return client;
}

const local = new LocalRepository();

export const useSession = create<SessionState>((set) => ({
  ready: !cloudEnabled,
  user: null,
  repo: local,

  init: async () => {
    if (!cloudEnabled) return;
    const db = await getClient();
    const { SupabaseRepository } = await import('./supabaseRepo');
    const apply = (u: { id: string; email?: string } | null | undefined) =>
      set({
        ready: true,
        user: u ? { id: u.id, email: u.email ?? '' } : null,
        repo: u ? new SupabaseRepository(db) : local,
      });
    const { data } = await db.auth.getSession();
    apply(data.session?.user);
    db.auth.onAuthStateChange((_e, s) => apply(s?.user));
  },

  sendLoginLink: async (email) => {
    if (!cloudEnabled) throw new Error('로그인 서버가 아직 연결되지 않았습니다.');
    const db = await getClient();
    const { error } = await db.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}${window.location.pathname}#/projects` },
    });
    if (error) throw new Error(error.message);
  },

  signOut: async () => {
    if (!cloudEnabled) return;
    const db = await getClient();
    await db.auth.signOut();
  },
}));

/** 공유 토큰 읽기: #/share/… 는 링크에 담긴 도면, #/view/… 는 서버 저장 도면 */
export async function loadShared(kind: 'share' | 'view', token: string) {
  if (kind === 'share') return local.getShared(token);
  if (!cloudEnabled) return null;
  const db = await getClient();
  const { SupabaseRepository } = await import('./supabaseRepo');
  return new SupabaseRepository(db).getShared(token);
}
