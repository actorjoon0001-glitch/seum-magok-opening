import { BRAND } from '../app/brand';
import { navigate } from '../app/router';
import { cloudEnabled, useSession } from '../data/session';

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button className="logo" title={BRAND.nameEn} onClick={onClick ?? (() => navigate('/'))}>
      <span className="logo-mark">⌂</span>
      <span className="logo-text">{BRAND.name}</span>
    </button>
  );
}

export function AppHeader({ active }: { active: 'templates' | 'projects' | 'login' }) {
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);
  return (
    <header className="app-header">
      <Logo />
      <nav className="app-nav">
        <a href="#/" className={active === 'templates' ? 'active' : ''}>기본 평면</a>
        <a href="#/projects" className={active === 'projects' ? 'active' : ''}>내 프로젝트</a>
      </nav>
      <div className="app-header-right">
        {user ? (
          <>
            <span className="user-email" title={user.email}>{user.email}</span>
            <button className="btn-ghost" onClick={signOut}>로그아웃</button>
          </>
        ) : (
          <a className="btn-ghost as-link" href="#/login">{cloudEnabled ? '로그인' : '이 기기에 저장 중'}</a>
        )}
      </div>
    </header>
  );
}
