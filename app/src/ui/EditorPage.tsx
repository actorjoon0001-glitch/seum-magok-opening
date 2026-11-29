import { useEditor } from '../state/editorStore';
import { PlanCanvas } from '../editor2d/PlanCanvas';
import { lazy, Suspense } from 'react';

const Viewer3D = lazy(() => import('../viewer3d/Viewer3D').then((m) => ({ default: m.Viewer3D })));
import { TopBar } from './TopBar';
import { ToolBar } from './ToolBar';
import { PropertiesPanel } from './PropertiesPanel';
import { AreaBar } from './AreaBar';
import { Toast } from './Toast';
import { useShortcuts } from './useShortcuts';
import './editor.css';

export function EditorPage() {
  const viewMode = useEditor((s) => s.viewMode);
  useShortcuts();
  return (
    <div className="editor">
      <TopBar />
      <div className="editor-body">
        <ToolBar />
        <main className={`stage stage-${viewMode}`}>
          {viewMode !== '3d' && (
            <div className="stage-pane">
              <PlanCanvas />
              <AreaBar />
            </div>
          )}
          {viewMode !== '2d' && (
            <div className="stage-pane">
              <Suspense fallback={<div className="viewer-loading">3D 준비 중…</div>}>
                <Viewer3D />
              </Suspense>
              {viewMode === '3d' && <AreaBar className="in-3d" />}
            </div>
          )}
          <Toast />
        </main>
        <PropertiesPanel />
      </div>
    </div>
  );
}
