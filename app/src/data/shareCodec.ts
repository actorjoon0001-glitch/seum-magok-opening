import type { Plan } from '../domain/types';
import type { SharedPlan } from './types';

/**
 * 서버 없이 공유: 평면 JSON → deflate 압축 → base64url.
 * 링크 자체에 도면이 들어 있어 보기 전용이다.
 */
function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const res = new Response(new Blob([data]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}

const VERSION = 'v1';

export async function encodeShare(shared: SharedPlan): Promise<string> {
  // 고객 정보는 넣지 않는다 (이름·도면만)
  const json = JSON.stringify({ n: shared.name, p: shared.plan });
  const raw = new TextEncoder().encode(json);
  if (typeof CompressionStream !== 'undefined') {
    return `${VERSION}z.${toBase64Url(await pipe(raw, new CompressionStream('deflate-raw')))}`;
  }
  return `${VERSION}j.${toBase64Url(raw)}`;
}

export async function decodeShare(token: string): Promise<SharedPlan | null> {
  try {
    const [head, body] = token.split('.');
    if (!body || !head.startsWith(VERSION)) return null;
    let bytes = fromBase64Url(body);
    if (head.endsWith('z')) bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as { n: string; p: Plan };
    if (!data.p || !Array.isArray(data.p.rooms)) return null;
    return { name: data.n, plan: data.p };
  } catch {
    return null;
  }
}
