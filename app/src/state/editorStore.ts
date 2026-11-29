import { create } from 'zustand';
import type { Id, Plan } from '../domain/types';
import { samplePlan } from '../templates/sample';

export type ViewMode = '2d' | '3d' | 'split';
export type Tool = 'select' | 'room' | 'window' | 'door' | 'furniture';

export interface EditorState {
  plan: Plan;
  customerName: string;
  selectedId: Id | null;
  viewMode: ViewMode;
  tool: Tool;
  setViewMode: (m: ViewMode) => void;
  setTool: (t: Tool) => void;
  select: (id: Id | null) => void;
  setCustomerName: (name: string) => void;
}

export const useEditor = create<EditorState>((set) => ({
  plan: samplePlan(),
  customerName: '',
  selectedId: null,
  viewMode: '2d',
  tool: 'select',
  setViewMode: (viewMode) => set({ viewMode }),
  setTool: (tool) => set({ tool }),
  select: (selectedId) => set({ selectedId }),
  setCustomerName: (customerName) => set({ customerName }),
}));
