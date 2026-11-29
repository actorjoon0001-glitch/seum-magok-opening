import { create } from 'zustand';
import type { Id, Plan, Rect, RoomType } from '../domain/types';
import { addRoom, removeRoom, updateRoom, type RoomPatch } from '../domain/rooms';
import { newId } from '../domain/ids';
import { samplePlan } from '../templates/sample';

export type ViewMode = '2d' | '3d' | 'split';
export type Tool = 'select' | 'room' | 'window' | 'door' | 'furniture';

export interface Notice {
  id: number;
  text: string;
  kind: 'error' | 'info';
}

export interface EditorState {
  plan: Plan;
  customerName: string;
  selectedId: Id | null;
  viewMode: ViewMode;
  tool: Tool;
  /** 방 그리기 도구에서 만들 방 종류 */
  drawRoomType: RoomType;
  notice: Notice | null;

  setViewMode: (m: ViewMode) => void;
  setTool: (t: Tool) => void;
  setDrawRoomType: (t: RoomType) => void;
  select: (id: Id | null) => void;
  setCustomerName: (name: string) => void;
  notify: (text: string, kind?: Notice['kind']) => void;

  /** 모든 도면 변경은 이 함수를 거친다 (6단계 되돌리기/다시하기의 기록 지점) */
  commitPlan: (next: Plan) => void;
  addRoomAt: (rect: Rect) => boolean;
  updateRoom: (id: Id, patch: RoomPatch) => boolean;
  deleteSelected: () => void;
}

let noticeSeq = 0;

export const useEditor = create<EditorState>((set, get) => ({
  plan: samplePlan(),
  customerName: '',
  selectedId: null,
  viewMode: '2d',
  tool: 'select',
  drawRoomType: 'bedroom',
  notice: null,

  setViewMode: (viewMode) => set({ viewMode }),
  setTool: (tool) => set({ tool }),
  setDrawRoomType: (drawRoomType) => set({ drawRoomType }),
  select: (selectedId) => set({ selectedId }),
  setCustomerName: (customerName) => set({ customerName }),
  notify: (text, kind = 'error') => set({ notice: { id: ++noticeSeq, text, kind } }),

  commitPlan: (plan) => set({ plan }),

  addRoomAt: (rect) => {
    const id = newId('room');
    const res = addRoom(get().plan, rect, get().drawRoomType, id);
    if (!res.ok) {
      get().notify(res.reason);
      return false;
    }
    get().commitPlan(res.plan);
    set({ selectedId: id, tool: 'select' });
    return true;
  },

  updateRoom: (id, patch) => {
    const res = updateRoom(get().plan, id, patch);
    if (!res.ok) {
      get().notify(res.reason);
      return false;
    }
    get().commitPlan(res.plan);
    return true;
  },

  deleteSelected: () => {
    const { selectedId, plan } = get();
    if (!selectedId || !plan.rooms.some((r) => r.id === selectedId)) return;
    get().commitPlan(removeRoom(plan, selectedId));
    set({ selectedId: null });
  },
}));
