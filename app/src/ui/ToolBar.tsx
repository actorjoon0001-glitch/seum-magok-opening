import { useEditor, type Tool } from '../state/editorStore';

const TOOLS: { tool: Tool; icon: string; label: string }[] = [
  { tool: 'select', icon: '↖', label: '선택' },
  { tool: 'room', icon: '▭', label: '방' },
  { tool: 'window', icon: '⊟', label: '창' },
  { tool: 'door', icon: '◜', label: '문' },
  { tool: 'furniture', icon: '▣', label: '가구' },
];

export function ToolBar() {
  const tool = useEditor((s) => s.tool);
  const setTool = useEditor((s) => s.setTool);
  return (
    <nav className="toolbar" aria-label="편집 도구">
      {TOOLS.map((t) => (
        <button
          key={t.tool}
          className={`tool-btn ${tool === t.tool ? 'active' : ''}`}
          aria-pressed={tool === t.tool}
          onClick={() => setTool(t.tool)}
        >
          <span className="tool-icon">{t.icon}</span>
          <span className="tool-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
