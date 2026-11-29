import { useEffect, useMemo, useState } from 'react';
import { AppHeader } from '../AppHeader';
import { PlanThumbnail } from '../PlanThumbnail';
import { useSession, cloudEnabled } from '../../data/session';
import type { ProjectRecord } from '../../data/types';
import { formatPyeong, summarizeArea } from '../../domain/area';
import { navigate } from '../../app/router';
import './pages.css';

function when(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function ProjectsPage() {
  const repo = useSession((s) => s.repo);
  const user = useSession((s) => s.user);
  const [items, setItems] = useState<ProjectRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    repo.listProjects().then((l) => alive && setItems(l), (e) => alive && setError(String(e.message ?? e)));
    return () => {
      alive = false;
    };
  }, [repo]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter((p) => !q || `${p.name} ${p.customerName} ${p.memo}`.toLowerCase().includes(q));
  }, [items, query]);

  const remove = async (p: ProjectRecord) => {
    if (!window.confirm(`"${p.name}"${p.customerName ? ` (${p.customerName})` : ''} 프로젝트를 삭제할까요?`)) return;
    await repo.deleteProject(p.id);
    setItems((l) => l?.filter((x) => x.id !== p.id) ?? null);
  };

  return (
    <div className="page">
      <AppHeader active="projects" />
      <main className="page-body">
        <div className="page-title-row">
          <div>
            <h1 className="page-title">내 프로젝트</h1>
            <p className="page-sub">
              {repo.kind === 'supabase'
                ? `${user?.email} 계정에 저장됩니다.`
                : cloudEnabled
                  ? '지금은 이 기기에만 저장됩니다. 로그인하면 어디서나 볼 수 있습니다.'
                  : '이 기기(브라우저)에 저장됩니다.'}
            </p>
          </div>
          <input className="search-input" type="search" placeholder="고객명·프로젝트명 검색" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="프로젝트 검색" />
        </div>
        {error && <p className="error-text">불러오지 못했습니다: {error}</p>}
        {items === null && !error && <p className="empty">불러오는 중…</p>}
        {items && items.length === 0 && (
          <div className="empty-box">
            <p>아직 저장한 프로젝트가 없습니다.</p>
            <a className="btn-primary as-link" href="#/">기본 평면에서 시작하기</a>
          </div>
        )}
        <div className="card-grid">
          {filtered.map((p) => (
            <div key={p.id} className="model-card project-card">
              <button className="card-open" onClick={() => navigate(`/edit/${p.id}`)} aria-label={`${p.name} 열기`}>
                <div className="model-thumb"><PlanThumbnail plan={p.plan} /></div>
                <div className="model-info">
                  <div className="model-name">{p.customerName ? `${p.customerName} 고객` : '고객명 없음'}</div>
                  <div className="model-area"><strong>{formatPyeong(summarizeArea(p.plan).floorPyeong)}</strong> · {p.name}</div>
                  {p.memo && <div className="model-summary memo">{p.memo}</div>}
                  <div className="model-date">{when(p.updatedAt)}</div>
                </div>
              </button>
              <button className="card-delete" onClick={() => remove(p)} aria-label={`${p.name} 삭제`}>삭제</button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
