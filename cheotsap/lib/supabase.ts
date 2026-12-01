import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** 서버 전용 Supabase 클라이언트 (anon 키 + RLS 로 insert 만 허용) */
export function getSupabase() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL / SUPABASE_ANON_KEY 환경변수가 설정되지 않았습니다.");
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}
