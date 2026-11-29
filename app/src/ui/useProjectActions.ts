import { useCallback, useState } from 'react';
import { useEditor } from '../state/editorStore';
import { useSession } from '../data/session';
import { navigate } from '../app/router';

/** 저장·공유 */
export function useProjectActions() {
  const repo = useSession((s) => s.repo);
  const [busy, setBusy] = useState(false);

  const save = useCallback(async () => {
    const s = useEditor.getState();
    setBusy(true);
    try {
      const rec = await repo.saveProject({
        id: s.projectId ?? undefined,
        name: s.plan.name,
        customerName: s.customerName,
        memo: s.memo,
        templateId: s.templateId ?? undefined,
        plan: s.plan,
      });
      const isNew = s.projectId !== rec.id;
      s.markSaved(rec.id);
      s.notify(repo.kind === 'local' ? '이 기기에 저장했습니다.' : '저장했습니다.', 'info');
      if (isNew) navigate(`/edit/${rec.id}`, { replace: true });
      return rec;
    } catch (e) {
      s.notify(`저장하지 못했습니다: ${(e as Error).message}`);
      return null;
    } finally {
      setBusy(false);
    }
  }, [repo]);

  /** 저장 후 공유 링크(전체 URL) */
  const share = useCallback(async () => {
    const rec = await save();
    if (!rec) return null;
    try {
      const hash = await repo.createShareLink(rec);
      return `${window.location.origin}${window.location.pathname}${hash}`;
    } catch (e) {
      useEditor.getState().notify(`공유 링크를 만들지 못했습니다: ${(e as Error).message}`);
      return null;
    }
  }, [repo, save]);

  return { save, share, busy };
}
