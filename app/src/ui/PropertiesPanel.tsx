import { useEditor } from '../state/editorStore';
import { useSelection } from '../state/selection';
import { FurnitureToolPanel, OpeningToolPanel, RoomToolPanel } from './panels/ToolPanels';
import { FurniturePanel, OpeningPanel, RoomPanel, WallPanel } from './panels/SelectionPanels';
import { ExteriorPanel } from './panels/ExteriorPanel';

export function PropertiesPanel() {
  const tool = useEditor((s) => s.tool);
  const sel = useSelection();
  let content: React.ReactNode;
  if (tool === 'room') content = <RoomToolPanel />;
  else if (tool === 'window' || tool === 'door') content = <OpeningToolPanel kind={tool} />;
  else if (tool === 'furniture') content = <FurnitureToolPanel />;
  else if (sel?.type === 'room') content = <RoomPanel room={sel.room} />;
  else if (sel?.type === 'wall') content = <WallPanel wall={sel.wall} />;
  else if (sel?.type === 'opening') content = <OpeningPanel opening={sel.opening} />;
  else if (sel?.type === 'furniture') content = <FurniturePanel item={sel.item} />;
  else content = <ExteriorPanel />;
  return <aside className="panel">{content}</aside>;
}
