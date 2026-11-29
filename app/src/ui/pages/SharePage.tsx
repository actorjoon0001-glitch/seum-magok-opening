import { lazy, Suspense, useEffect, useState } from 'react';
import { loadShared } from '../../data/session';
import { useEditor } from '../../state/editorStore';
import { PlanCanvas } from '../../editor2d/PlanCanvas';
import { AreaBar } from '../AreaBar';
import { Logo } from '../AppHeader';
import '../editor.css';
import './pages.css';

const Viewer3D = lazy(() => import('../../viewer3d/Viewer3D').then((m) => ({ default: m.Viewer3D })));

/** 보기 전용 공유 화면 */
export function SharePage({ kind, token }: { kind: 'share' | 'view'; token: string }) {
  const loadPlan = useEditor((s) => s.loadPlan);
  const plan = useEditor((s) => s.plan);
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading');
  const [name, setName] = useState('');
  const [view, setView] = useState<'3d' | '2d'>('3d');

  useEffect(() => {
    let alive = true;
    loadShared(kind, token).then((s) => {
      if (!alive) return;
      if (!s) return setState('missing');
      loadPlan(s.plan);
      setName(s.name);
      setState('ok');
    });
    return () => {
      alive = false;
    };
  }, [kind, token, loadPlan]);

  return (
    <div className="editor share">
      <header className="topbar">
        <Logo />
        <div className="project-meta">
          <div className="project-name">{name || '공유된 설계'}</div>
          <span className="readonly-badge">보기 전용</span>
        </div>
        <div className="segmented" role="tablist" aria-label="보기 방식">
          <button role="tab" aria-selected={view === '3d'} className={view === '3d' ? 'active' : ''} onClick={() => setView('3d')}>3D</button>
          <button role="tab" aria-selected={view === '2d'} className={view === '2d' ? 'active' : ''} onClick={() => setView('2d')}>평면도</button>
        </div>
      </header>
      <main className="share-stage">
        {state === 'loading' && <p className="empty">불러오는 중…</p>}
        {state === 'missing' && <p className="empty">공유 링크가 잘못되었거나 만료되었습니다.</p>}
        {state === 'ok' && (
          <>
            {view === '2d' ? <PlanCanvas readOnly /> : (
              <Suspense fallback={<div className="viewer-loading">3D 준비 중…</div>}>
                <Viewer3D plan={plan} />
              </Suspense>
            )}
            <AreaBar />
          </>
        )}
      </main>
    </div>
  );
}
