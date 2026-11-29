import { create } from 'zustand';
import type { Exterior, Id, Opening, Plan, Rect, RoomType } from '../domain/types';
import { addRoom, removeRoom, updateRoom, type RoomPatch } from '../domain/rooms';
import { addOpening, makeOpening, removeOpening, updateOpening } from '../domain/openings';
import { addFurniture, furnishRoom, makeFurniture, removeFurniture, updateFurniture } from '../domain/furniture';
import { setWallOpen, type Wall } from '../domain/walls';
import { createHistory, pushHistory, redo, undo, type History } from '../domain/history';
import { newId } from '../domain/ids';
import { findTemplate } from '../templates/catalog';
import { emptyPlan } from '../domain/defaults';

export type ViewMode = '2d' | '3d' | 'split';
export type Tool = 'select' | 'room' | 'window' | 'door' | 'furniture';

export interface Notice {
  id: number;
  text: string;
  kind: 'error' | 'info';
}

export interface EditorState {
  history: History<Plan>;
  plan: Plan;
  /** 현재 편집 중인 프로젝트 (저장 전이면 null) */
  projectId: Id | null;
  templateId: string | null;
  customerName: string;
  memo: string;
  dirty: boolean;
  selectedId: Id | null;
  viewMode: ViewMode;
  tool: Tool;
  drawRoomType: RoomType;
  windowSubtype: string;
  doorSubtype: string;
  furnitureKind: string;
  notice: Notice | null;

  setViewMode: (m: ViewMode) => void;
  setTool: (t: Tool) => void;
  setDrawRoomType: (t: RoomType) => void;
  setWindowSubtype: (s: string) => void;
  setDoorSubtype: (s: string) => void;
  setFurnitureKind: (k: string) => void;
  select: (id: Id | null) => void;
  setCustomerName: (name: string) => void;
  setMemo: (memo: string) => void;
  setPlanName: (name: string) => void;
  notify: (text: string, kind?: Notice['kind']) => void;

  /** 새 평면 불러오기 (기록 초기화) */
  loadPlan: (plan: Plan, meta?: { projectId?: Id | null; templateId?: string | null; customerName?: string; memo?: string }) => void;
  markSaved: (projectId: Id) => void;
  /** 모든 도면 변경은 여기를 거쳐 되돌리기 기록에 남는다 */
  commitPlan: (next: Plan) => void;
  undo: () => void;
  redo: () => void;

  addRoomAt: (rect: Rect) => boolean;
  updateRoom: (id: Id, patch: RoomPatch) => boolean;
  furnishSelectedRoom: () => void;

  toggleWall: (wall: Wall) => void;

  placeOpening: (wall: Wall, offset: number) => boolean;
  updateOpening: (id: Id, patch: Partial<Omit<Opening, 'id'>>) => boolean;

  placeFurniture: (x: number, y: number) => void;
  moveFurniture: (id: Id, x: number, y: number) => void;
  rotateFurniture: (id: Id, delta: number) => void;

  updateExterior: (patch: Partial<Exterior>) => void;
  updateRoof: (patch: Partial<Exterior['roof']>) => void;

  deleteSelected: () => void;
}

let noticeSeq = 0;

const initial = findTemplate('modular-20')?.createPlan() ?? emptyPlan();

export const useEditor = create<EditorState>((set, get) => {
  const fail = (reason: string) => {
    get().notify(reason);
    return false;
  };

  return {
    history: createHistory(initial),
    plan: initial,
    projectId: null,
    templateId: null,
    customerName: '',
    memo: '',
    dirty: false,
    selectedId: null,
    viewMode: '2d',
    tool: 'select',
    drawRoomType: 'bedroom',
    windowSubtype: 'slide-window',
    doorSubtype: 'swing-door',
    furnitureKind: 'bed-queen',
    notice: null,

    setViewMode: (viewMode) => set({ viewMode }),
    setTool: (tool) => set({ tool }),
    setDrawRoomType: (drawRoomType) => set({ drawRoomType }),
    setWindowSubtype: (windowSubtype) => set({ windowSubtype }),
    setDoorSubtype: (doorSubtype) => set({ doorSubtype }),
    setFurnitureKind: (furnitureKind) => set({ furnitureKind }),
    select: (selectedId) => set({ selectedId }),
    setCustomerName: (customerName) => set({ customerName, dirty: true }),
    setMemo: (memo) => set({ memo, dirty: true }),
    setPlanName: (name) => {
      if (name.trim() && name !== get().plan.name) get().commitPlan({ ...get().plan, name: name.trim() });
    },
    notify: (text, kind = 'error') => set({ notice: { id: ++noticeSeq, text, kind } }),

    loadPlan: (plan, meta = {}) =>
      set({
        history: createHistory(plan),
        plan,
        projectId: meta.projectId ?? null,
        templateId: meta.templateId ?? null,
        customerName: meta.customerName ?? '',
        memo: meta.memo ?? '',
        dirty: false,
        selectedId: null,
        tool: 'select',
      }),
    markSaved: (projectId) => set({ projectId, dirty: false }),

    commitPlan: (next) => {
      const history = pushHistory(get().history, next);
      set({ history, plan: history.present, dirty: true });
    },
    undo: () => {
      const history = undo(get().history);
      set({ history, plan: history.present, selectedId: null, dirty: true });
    },
    redo: () => {
      const history = redo(get().history);
      set({ history, plan: history.present, selectedId: null, dirty: true });
    },

    addRoomAt: (rect) => {
      const id = newId('room');
      const res = addRoom(get().plan, rect, get().drawRoomType, id);
      if (!res.ok) return fail(res.reason);
      get().commitPlan(res.plan);
      set({ selectedId: id, tool: 'select' });
      return true;
    },

    updateRoom: (id, patch) => {
      const res = updateRoom(get().plan, id, patch);
      if (!res.ok) return fail(res.reason);
      get().commitPlan(res.plan);
      return true;
    },

    furnishSelectedRoom: () => {
      const { plan, selectedId } = get();
      const room = plan.rooms.find((r) => r.id === selectedId);
      if (!room) return;
      const items = furnishRoom(room, plan.furniture);
      if (items.length === 0) {
        get().notify('이 방에 넣을 기본 가구가 없거나 공간이 부족합니다.', 'info');
        return;
      }
      get().commitPlan({ ...plan, furniture: [...plan.furniture, ...items] });
      get().notify(`가구 ${items.length}개를 배치했습니다.`, 'info');
    },

    toggleWall: (wall) => {
      if (wall.kind === 'exterior') return;
      get().commitPlan(setWallOpen(get().plan, wall, wall.kind === 'interior'));
      set({ selectedId: null });
    },

    placeOpening: (wall, offset) => {
      const { tool, windowSubtype, doorSubtype } = get();
      const subtype = tool === 'door' ? doorSubtype : windowSubtype;
      const o = makeOpening(subtype, wall, offset);
      const res = addOpening(get().plan, o);
      if (!res.ok) return fail(res.reason);
      get().commitPlan(res.plan);
      set({ selectedId: o.id });
      return true;
    },

    updateOpening: (id, patch) => {
      const res = updateOpening(get().plan, id, patch);
      if (!res.ok) return fail(res.reason);
      get().commitPlan(res.plan);
      return true;
    },

    placeFurniture: (x, y) => {
      const f = makeFurniture(get().furnitureKind, x, y);
      get().commitPlan(addFurniture(get().plan, f));
      set({ selectedId: f.id });
    },
    moveFurniture: (id, x, y) => get().commitPlan(updateFurniture(get().plan, id, { x, y })),
    rotateFurniture: (id, delta) => {
      const f = get().plan.furniture.find((i) => i.id === id);
      if (f) get().commitPlan(updateFurniture(get().plan, id, { rotation: f.rotation + delta }));
    },

    updateExterior: (patch) => {
      const plan = get().plan;
      get().commitPlan({ ...plan, exterior: { ...plan.exterior, ...patch } });
    },
    updateRoof: (patch) => {
      const plan = get().plan;
      get().commitPlan({ ...plan, exterior: { ...plan.exterior, roof: { ...plan.exterior.roof, ...patch } } });
    },

    deleteSelected: () => {
      const { selectedId: id, plan } = get();
      if (!id) return;
      if (plan.rooms.some((r) => r.id === id)) get().commitPlan(removeRoom(plan, id));
      else if (plan.openings.some((o) => o.id === id)) get().commitPlan(removeOpening(plan, id));
      else if (plan.furniture.some((f) => f.id === id)) get().commitPlan(removeFurniture(plan, id));
      else return;
      set({ selectedId: null });
    },
  };
});
