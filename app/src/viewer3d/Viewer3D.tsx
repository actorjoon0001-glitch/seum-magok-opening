import { useEffect, useRef, useState } from 'react';
import { useEditor } from '../state/editorStore';
import type { Plan } from '../domain/types';
import { HouseViewer, type CameraMode } from './HouseViewer';
import type { Season } from './sun';
import './viewer3d.css';

const SEASONS: { id: Season; label: string }[] = [
  { id: 'spring', label: '봄' },
  { id: 'summer', label: '여름' },
  { id: 'autumn', label: '가을' },
  { id: 'winter', label: '겨울' },
];

/** 3D 보기. plan 을 넘기면 그 도면을, 아니면 편집 중인 도면을 보여준다 */
export function Viewer3D({ plan: planProp }: { plan?: Plan }) {
  const editorPlan = useEditor((s) => s.plan);
  const plan = planProp ?? editorPlan;
  const hostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HouseViewer | null>(null);
  const [showRoof, setShowRoof] = useState(true);
  const [hour, setHour] = useState(14);
  const [season, setSeason] = useState<Season>('spring');
  const [mode, setMode] = useState<CameraMode>('orbit');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    try {
      viewerRef.current = new HouseViewer(hostRef.current);
    } catch {
      setError('이 기기에서는 3D(WebGL)를 표시할 수 없습니다.');
    }
    return () => {
      viewerRef.current?.dispose();
      viewerRef.current = null;
    };
  }, []);

  // 도면 변경 → 짧게 모아서 다시 생성
  useEffect(() => {
    const t = setTimeout(() => viewerRef.current?.setPlan(plan), 60);
    return () => clearTimeout(t);
  }, [plan]);

  useEffect(() => {
    viewerRef.current?.setOptions({ showRoof, hour, season });
  }, [showRoof, hour, season]);

  const changeMode = (m: CameraMode) => {
    viewerRef.current?.setMode(m);
    setMode(m);
  };

  const hold = (forward: number, turn: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      viewerRef.current?.setMove(forward, turn);
    },
    onPointerUp: () => viewerRef.current?.setMove(0, 0),
    onPointerCancel: () => viewerRef.current?.setMove(0, 0),
  });

  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60);

  return (
    <div className="viewer3d">
      <div className="viewer3d-canvas" ref={hostRef} />
      {error && <div className="viewer3d-error">{error}</div>}

      <div className="viewer3d-toolbar">
        <div className="segmented small">
          <button className={mode === 'orbit' ? 'active' : ''} onClick={() => changeMode('orbit')}>외부</button>
          <button className={mode === 'walk' ? 'active' : ''} onClick={() => changeMode('walk')}>실내 걷기</button>
        </div>
        {mode === 'orbit' && (
          <>
            <button className={`chip-toggle ${showRoof ? '' : 'off'}`} onClick={() => setShowRoof((v) => !v)} aria-pressed={!showRoof}>
              {showRoof ? '지붕 끄기' : '지붕 켜기'}
            </button>
            <button className="chip-toggle" onClick={() => viewerRef.current?.frame()}>⟲ 처음 시점</button>
            <button className="chip-toggle" onClick={() => viewerRef.current?.topView()}>⬒ 위에서</button>
          </>
        )}
      </div>

      <div className="viewer3d-sun">
        <div className="sun-row">
          <span className="sun-time">☀ {String(hh).padStart(2, '0')}:{String(mm).padStart(2, '0')}</span>
          <div className="season-chips">
            {SEASONS.map((s) => (
              <button key={s.id} className={season === s.id ? 'active' : ''} onClick={() => setSeason(s.id)}>{s.label}</button>
            ))}
          </div>
        </div>
        <input
          type="range" min={6} max={19} step={0.25} value={hour}
          onChange={(e) => setHour(Number(e.target.value))}
          aria-label="시간대"
        />
      </div>

      {mode === 'walk' && (
        <>
          <div className="walk-hint">끌어서 둘러보기 · W/S 또는 ↑↓ 이동 · A/D 옆걸음</div>
          <div className="walk-pad">
            <button {...hold(0, -1)} aria-label="왼쪽으로 돌기">⟲</button>
            <button {...hold(1, 0)} aria-label="앞으로">▲</button>
            <button {...hold(0, 1)} aria-label="오른쪽으로 돌기">⟳</button>
            <span />
            <button {...hold(-1, 0)} aria-label="뒤로">▼</button>
            <span />
          </div>
        </>
      )}
    </div>
  );
}
