import { useEffect } from 'react';
import { useEditor } from '../state/editorStore';

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
}

/** Delete: 삭제 · 방향키: 격자만큼 이동(Shift ×10) · Esc: 선택 해제/선택 도구 · R: 방 도구 · V: 선택 도구 */
export function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const s = useEditor.getState();
      const room = s.plan.rooms.find((r) => r.id === s.selectedId);
      const step = s.plan.settings.grid * (e.shiftKey ? 10 : 1);
      const arrows: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
      };
      if ((e.key === 'Delete' || e.key === 'Backspace') && room) {
        e.preventDefault();
        s.deleteSelected();
      } else if (arrows[e.key] && room) {
        e.preventDefault();
        const [dx, dy] = arrows[e.key];
        s.updateRoom(room.id, { x: room.x + dx, y: room.y + dy });
      } else if (e.key === 'Escape') {
        if (s.tool !== 'select') s.setTool('select');
        else s.select(null);
      } else if (e.key === 'r' || e.key === 'R') {
        s.setTool('room');
      } else if (e.key === 'v' || e.key === 'V') {
        s.setTool('select');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
