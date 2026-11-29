import { useState } from 'react';
import { useEditor } from '../state/editorStore';
import { Dialog } from './Dialog';

export function ProjectInfoDialog({ onClose }: { onClose: () => void }) {
  const s = useEditor.getState();
  const [name, setName] = useState(s.plan.name);
  const [customer, setCustomer] = useState(s.customerName);
  const [memo, setMemo] = useState(s.memo);
  const apply = () => {
    const st = useEditor.getState();
    if (name.trim() && name !== st.plan.name) st.setPlanName(name);
    if (customer !== st.customerName) st.setCustomerName(customer);
    if (memo !== st.memo) st.setMemo(memo);
    onClose();
  };
  return (
    <Dialog title="프로젝트 정보" onClose={onClose}>
      <form className="dialog-form" onSubmit={(e) => { e.preventDefault(); apply(); }}>
        <label className="field"><span className="field-label">고객명</span>
          <span className="field-input"><input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="예: 김민수" /></span>
        </label>
        <label className="field"><span className="field-label">프로젝트(평면) 이름</span>
          <span className="field-input"><input value={name} onChange={(e) => setName(e.target.value)} /></span>
        </label>
        <label className="field"><span className="field-label">상담 메모</span>
          <textarea className="memo-input" rows={4} value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="예: 남향 선호, 다락 문의, 예산 1억 내외" />
        </label>
        <div className="dialog-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>취소</button>
          <button className="btn-primary">확인</button>
        </div>
      </form>
    </Dialog>
  );
}

export function ShareDialog({ url, onClose }: { url: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      (document.getElementById('share-url') as HTMLInputElement | null)?.select();
    }
  };
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;
  return (
    <Dialog title="보기 전용 링크" onClose={onClose}>
      <p className="page-sub">링크를 받은 사람은 평면도와 3D를 볼 수만 있고 고칠 수 없습니다. 고객명·메모는 포함되지 않습니다.</p>
      <div className="share-row">
        <input id="share-url" className="share-url" readOnly value={url} onFocus={(e) => e.target.select()} />
        <button className="btn-primary" onClick={copy}>{copied ? '복사됨 ✓' : '복사'}</button>
      </div>
      <div className="dialog-actions">
        {canShare && <button className="btn-ghost" onClick={() => navigator.share({ title: '주택 설계', url }).catch(() => {})}>다른 앱으로 보내기</button>}
        <a className="btn-ghost as-link" href={url} target="_blank" rel="noreferrer">새 창에서 보기</a>
      </div>
    </Dialog>
  );
}
