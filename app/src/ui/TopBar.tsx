import { useEffect, useState } from 'react';
import { useEditor, type ViewMode } from '../state/editorStore';
import { navigate } from '../app/router';
import { Logo } from './AppHeader';
import { useProjectActions } from './useProjectActions';
import { ProjectInfoDialog, ShareDialog } from './ProjectDialogs';

const VIEW_MODES: { mode: ViewMode; label: string }[] = [
  { mode: '2d', label: '2D' },
  { mode: '3d', label: '3D' },
  { mode: 'split', label: '분할' },
];

export function TopBar() {
  const planName = useEditor((s) => s.plan.name);
  const customerName = useEditor((s) => s.customerName);
  const dirty = useEditor((s) => s.dirty);
  const projectId = useEditor((s) => s.projectId);
  const viewMode = useEditor((s) => s.viewMode);
  const setViewMode = useEditor((s) => s.setViewMode);
  const canUndo = useEditor((s) => s.history.past.length > 0);
  const canRedo = useEditor((s) => s.history.future.length > 0);
  const undo = useEditor((s) => s.undo);
  const redo = useEditor((s) => s.redo);
  const { save, share, busy } = useProjectActions();
  const [infoOpen, setInfoOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  // Ctrl/Cmd+S 저장
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const goHome = () => {
    if (dirty && !window.confirm('저장하지 않은 변경이 있습니다. 나갈까요?')) return;
    navigate('/');
  };

  const status = busy ? '저장 중…' : dirty ? '저장 안 됨' : projectId ? '저장됨' : '';

  return (
    <header className="topbar">
      <Logo onClick={goHome} />

      <button className="project-meta as-button" onClick={() => setInfoOpen(true)} title="프로젝트 정보 (고객명·메모)">
        <span className="project-customer">{customerName ? `${customerName} 고객` : '고객명 입력'}</span>
        <span className="project-name">{planName}</span>
        {status && <span className={`save-status ${dirty ? 'dirty' : ''}`}>{status}</span>}
      </button>

      <div className="topbar-actions">
        <div className="history-btns">
          <button className="icon-btn" disabled={!canUndo} onClick={undo} title="되돌리기 (Ctrl+Z)" aria-label="되돌리기">↶</button>
          <button className="icon-btn" disabled={!canRedo} onClick={redo} title="다시하기 (Ctrl+Shift+Z)" aria-label="다시하기">↷</button>
        </div>
        <div className="segmented" role="tablist" aria-label="보기 방식">
          {VIEW_MODES.map(({ mode, label }) => (
            <button key={mode} role="tab" aria-selected={viewMode === mode} className={viewMode === mode ? 'active' : ''} onClick={() => setViewMode(mode)}>
              {label}
            </button>
          ))}
        </div>
        <button className="btn-ghost" disabled={busy} onClick={async () => setShareUrl(await share())}>공유</button>
        <button className="btn-primary" disabled={busy} onClick={save}>저장</button>
      </div>

      {infoOpen && <ProjectInfoDialog onClose={() => setInfoOpen(false)} />}
      {shareUrl && <ShareDialog url={shareUrl} onClose={() => setShareUrl(null)} />}
    </header>
  );
}
