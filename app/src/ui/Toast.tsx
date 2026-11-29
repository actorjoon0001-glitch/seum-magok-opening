import { useEffect, useState } from 'react';
import { useEditor } from '../state/editorStore';

export function Toast() {
  const notice = useEditor((s) => s.notice);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!notice) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(t);
  }, [notice]);
  if (!notice || !visible) return null;
  return (
    <div className={`toast toast-${notice.kind}`} role="status" key={notice.id}>
      {notice.text}
    </div>
  );
}
