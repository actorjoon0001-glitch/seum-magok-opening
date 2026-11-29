import { useEffect } from 'react';
import { useEditor, type Tool } from '../state/editorStore';

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
}

const TOOL_KEYS: Record<string, Tool> = { v: 'select', r: 'room', w: 'window', d: 'door', f: 'furniture' };

/**
 * Ctrl/Cmd+Z 되돌리기 · Ctrl/Cmd+Shift+Z, Ctrl+Y 다시하기
 * Delete 삭제 · 방향키 이동(Shift ×10) · [ ] 가구 회전 · Esc 해제
 * V 선택 · R 방 · W 창 · D 문 · F 가구
 */
export function useShortcuts(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || document.body.dataset.walking) return;
      const s = useEditor.getState();
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) s.redo();
        else s.undo();
        return;
      }
      if (mod && key === 'y') {
        e.preventDefault();
        s.redo();
        return;
      }
      if (mod || e.altKey) return;

      const id = s.selectedId;
      const room = s.plan.rooms.find((r) => r.id === id);
      const item = s.plan.furniture.find((f) => f.id === id);
      const opening = s.plan.openings.find((o) => o.id === id);
      const step = s.plan.settings.grid * (e.shiftKey ? 10 : 1);
      const arrows: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
      };

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (id) {
          e.preventDefault();
          s.deleteSelected();
        }
      } else if (arrows[e.key] && (room || item || opening)) {
        e.preventDefault();
        const [dx, dy] = arrows[e.key];
        if (room) s.updateRoom(room.id, { x: room.x + dx, y: room.y + dy });
        else if (item) s.moveFurniture(item.id, item.x + dx / 2, item.y + dy / 2);
        else if (opening) {
          const d = opening.axis === 'h' ? dx : dy;
          if (d) s.updateOpening(opening.id, { offset: opening.offset + d / 2 });
        }
      } else if ((e.key === '[' || e.key === ']') && item) {
        s.rotateFurniture(item.id, e.key === ']' ? 90 : -90);
      } else if (e.key === 'Escape') {
        if (s.tool !== 'select') s.setTool('select');
        else s.select(null);
      } else if (TOOL_KEYS[key]) {
        s.setTool(TOOL_KEYS[key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
