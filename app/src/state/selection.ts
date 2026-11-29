import { useMemo } from 'react';
import type { Furniture, Opening, Room } from '../domain/types';
import { buildWalls, type Wall } from '../domain/walls';
import { useEditor } from './editorStore';

export type Selection =
  | { type: 'room'; room: Room }
  | { type: 'wall'; wall: Wall }
  | { type: 'opening'; opening: Opening }
  | { type: 'furniture'; item: Furniture }
  | null;

/** 도면에서 계산된 벽 (도면이 바뀔 때만 다시 계산) */
export function useWalls(): Wall[] {
  const plan = useEditor((s) => s.plan);
  return useMemo(() => buildWalls(plan), [plan]);
}

export function useSelection(): Selection {
  const plan = useEditor((s) => s.plan);
  const id = useEditor((s) => s.selectedId);
  const walls = useWalls();
  return useMemo(() => {
    if (!id) return null;
    const room = plan.rooms.find((r) => r.id === id);
    if (room) return { type: 'room', room };
    const opening = plan.openings.find((o) => o.id === id);
    if (opening) return { type: 'opening', opening };
    const item = plan.furniture.find((f) => f.id === id);
    if (item) return { type: 'furniture', item };
    const wall = walls.find((w) => w.id === id);
    if (wall) return { type: 'wall', wall };
    return null;
  }, [id, plan, walls]);
}
