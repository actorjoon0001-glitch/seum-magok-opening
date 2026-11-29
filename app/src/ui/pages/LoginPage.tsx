import { useState } from 'react';
import { AppHeader } from '../AppHeader';
import { cloudEnabled, useSession } from '../../data/session';
import './pages.css';

export function LoginPage() {
  const user = useSession((s) => s.user);
  const sendLoginLink = useSession((s) => s.sendLoginLink);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      await sendLoginLink(email.trim());
      setState('sent');
    } catch (err) {
      setError((err as Error).message);
      setState('error');
    }
  };

  return (
    <div className="page">
      <AppHeader active="login" />
      <main className="page-body narrow">
        <div className="login-card">
          <h1 className="page-title">로그인</h1>
          {user ? (
            <p>{user.email} 계정으로 로그인되어 있습니다. <a href="#/projects">내 프로젝트 보기</a></p>
          ) : !cloudEnabled ? (
            <>
              <p className="page-sub">
                아직 로그인 서버(Supabase)가 연결되지 않아, 프로젝트는 <strong>이 기기 브라우저</strong>에 저장됩니다.
                저장·불러오기·공유 링크는 그대로 쓸 수 있습니다.
              </p>
              <p className="page-sub">관리자가 Supabase 주소와 키를 설정하면 이메일 로그인과 기기 간 동기화가 켜집니다.</p>
              <a className="btn-primary as-link" href="#/projects">내 프로젝트로</a>
            </>
          ) : state === 'sent' ? (
            <p className="page-sub"><strong>{email}</strong> 으로 로그인 링크를 보냈습니다. 메일의 링크를 누르면 로그인됩니다.</p>
          ) : (
            <form onSubmit={submit}>
              <p className="page-sub">이메일로 로그인 링크를 보내 드립니다. 비밀번호는 필요 없습니다.</p>
              <label className="field">
                <span className="field-label">이메일</span>
                <span className="field-input">
                  <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
                </span>
              </label>
              {state === 'error' && <p className="error-text">{error}</p>}
              <button className="btn-primary wide" disabled={state === 'sending'}>{state === 'sending' ? '보내는 중…' : '로그인 링크 받기'}</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
