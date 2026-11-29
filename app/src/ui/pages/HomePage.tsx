import { useMemo, useState } from 'react';
import { AppHeader } from '../AppHeader';
import { PlanThumbnail } from '../PlanThumbnail';
import { SERIES, searchTemplates, type Series } from '../../templates/catalog';
import { summarizeArea, formatM2, formatPyeong } from '../../domain/area';
import { navigate } from '../../app/router';
import './pages.css';

export function HomePage() {
  const [series, setSeries] = useState<Series | '전체'>('전체');
  const [query, setQuery] = useState('');
  const list = useMemo(() => searchTemplates(query, series), [query, series]);
  // 카드 썸네일·면적용 미리보기 (한 번만 생성)
  const previews = useMemo(() => new Map(list.map((t) => [t.id, t.createPlan()])), [list]);

  return (
    <div className="page">
      <AppHeader active="templates" />
      <main className="page-body">
        <div className="page-title-row">
          <div>
            <h1 className="page-title">기본 평면에서 시작하기</h1>
            <p className="page-sub">모델을 고르면 바로 편집 화면이 열립니다. 방·창·문을 바꾸고 3D로 보여주세요.</p>
          </div>
          <input
            className="search-input"
            type="search"
            placeholder="모델명·평수·룸 수 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="템플릿 검색"
          />
        </div>

        <div className="tabs" role="tablist" aria-label="시리즈">
          {(['전체', ...SERIES] as const).map((s) => (
            <button key={s} role="tab" aria-selected={series === s} className={series === s ? 'active' : ''} onClick={() => setSeries(s)}>
              {s}
            </button>
          ))}
        </div>

        <div className="card-grid">
          {list.map((t) => {
            const plan = previews.get(t.id)!;
            const area = summarizeArea(plan);
            return (
              <button key={t.id} className="model-card" onClick={() => navigate(`/new/${t.id}`)}>
                <div className="model-thumb">
                  {t.imageUrl ? <img src={t.imageUrl} alt={t.modelName} loading="lazy" /> : <PlanThumbnail plan={plan} />}
                  <span className="series-badge">{t.series}</span>
                </div>
                <div className="model-info">
                  <div className="model-name">{t.modelName}</div>
                  <div className="model-area">
                    <strong>{formatPyeong(area.floorPyeong)}</strong> · {formatM2(area.floorM2)}
                  </div>
                  <div className="model-summary">{t.summary}</div>
                </div>
              </button>
            );
          })}
          <button className="model-card blank" onClick={() => navigate('/new/blank')}>
            <div className="model-thumb blank-thumb">＋</div>
            <div className="model-info">
              <div className="model-name">빈 도면</div>
              <div className="model-summary">처음부터 방을 그려서 시작</div>
            </div>
          </button>
        </div>
        {list.length === 0 && <p className="empty">"{query}"에 맞는 모델이 없습니다.</p>}
      </main>
    </div>
  );
}
