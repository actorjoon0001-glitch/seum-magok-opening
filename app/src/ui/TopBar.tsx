import { BRAND } from '../app/brand';
import { useEditor, type ViewMode } from '../state/editorStore';

const VIEW_MODES: { mode: ViewMode; label: string }[] = [
  { mode: '2d', label: '2D' },
  { mode: '3d', label: '3D' },
  { mode: 'split', label: '분할' },
];

export function TopBar() {
  const planName = useEditor((s) => s.plan.name);
  const customerName = useEditor((s) => s.customerName);
  const setCustomerName = useEditor((s) => s.setCustomerName);
  const viewMode = useEditor((s) => s.viewMode);
  const setViewMode = useEditor((s) => s.setViewMode);
  const canUndo = useEditor((s) => s.history.past.length > 0);
  const canRedo = useEditor((s) => s.history.future.length > 0);
  const undo = useEditor((s) => s.undo);
  const redo = useEditor((s) => s.redo);

  return (
    <header className="topbar">
      <div className="logo" title={BRAND.nameEn}>
        <span className="logo-mark">⌂</span>
        <span className="logo-text">{BRAND.name}</span>
      </div>

      <div className="project-meta">
        <div className="project-name">{planName}</div>
        <input
          className="customer-input"
          placeholder="고객명"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
      </div>

      <div className="topbar-actions">
        <div className="history-btns">
          <button className="icon-btn" disabled={!canUndo} onClick={undo} title="되돌리기 (Ctrl+Z)" aria-label="되돌리기">↶</button>
          <button className="icon-btn" disabled={!canRedo} onClick={redo} title="다시하기 (Ctrl+Shift+Z)" aria-label="다시하기">↷</button>
        </div>
        <div className="segmented" role="tablist" aria-label="보기 방식">
          {VIEW_MODES.map(({ mode, label }) => (
            <button
              key={mode}
              role="tab"
              aria-selected={viewMode === mode}
              className={viewMode === mode ? 'active' : ''}
              onClick={() => setViewMode(mode)}
            >
              {label}
            </button>
          ))}
        </div>
        <button className="btn-ghost" disabled>공유</button>
        <button className="btn-primary" disabled>저장</button>
      </div>
    </header>
  );
}
