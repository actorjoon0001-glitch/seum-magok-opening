import { useEditor } from '../state/editorStore';
import { PlanCanvas } from '../editor2d/PlanCanvas';
import { Viewer3DPlaceholder } from '../viewer3d/Viewer3DPlaceholder';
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
            </div>
          )}
          {viewMode !== '2d' && (
            <div className="stage-pane">
              <Viewer3DPlaceholder />
            </div>
          )}
          <AreaBar />
          <Toast />
        </main>
        <PropertiesPanel />
      </div>
    </div>
  );
}
