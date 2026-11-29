import { useEffect, useState } from 'react';
import { useEditor } from '../../state/editorStore';
import { useSession } from '../../data/session';
import { findTemplate } from '../../templates/catalog';
import { emptyPlan } from '../../domain/defaults';
import { navigate } from '../../app/router';
import { EditorPage } from '../EditorPage';

/**
 * #/new/:templateId → 템플릿으로 새 편집 (저장 전)
 * #/edit/:projectId → 저장된 프로젝트 불러오기
 * #/edit            → 지금 편집 중인 것 계속
 */
export function EditorRoute({ action, id }: { action: 'new' | 'edit'; id?: string }) {
  const repo = useSession((s) => s.repo);
  const ready = useSession((s) => s.ready);
  const loadPlan = useEditor((s) => s.loadPlan);
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading');

  useEffect(() => {
    let alive = true;
    if (action === 'new') {
      const t = id && id !== 'blank' ? findTemplate(id) : undefined;
      loadPlan(t ? t.createPlan() : emptyPlan('새 평면'), { templateId: t?.id ?? null });
      useEditor.getState().setTool(t ? 'select' : 'room');
      navigate('/edit', { replace: true });
      setState('ok');
      return;
    }
    if (!id) {
      setState('ok');
      return;
    }
    if (useEditor.getState().projectId === id) {
      setState('ok');
      return;
    }
    if (!ready) return;
    repo.getProject(id).then((p) => {
      if (!alive) return;
      if (!p) return setState('missing');
      loadPlan(p.plan, { projectId: p.id, templateId: p.templateId ?? null, customerName: p.customerName, memo: p.memo });
      setState('ok');
    });
    return () => {
      alive = false;
    };
  }, [action, id, repo, ready, loadPlan]);

  // 저장 안 한 채 창을 닫으려 하면 확인
  useEffect(() => {
    const onBefore = (e: BeforeUnloadEvent) => {
      if (useEditor.getState().dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, []);

  if (state === 'missing') {
    return (
      <div className="page"><main className="page-body narrow">
        <p className="empty">프로젝트를 찾을 수 없습니다. <a href="#/projects">내 프로젝트로</a></p>
      </main></div>
    );
  }
  if (state === 'loading') return <div className="page"><p className="empty">불러오는 중…</p></div>;
  return <EditorPage />;
}
