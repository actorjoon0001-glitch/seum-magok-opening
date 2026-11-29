import { useEffect } from 'react';
import { useRoute } from './router';
import { useSession } from '../data/session';
import { HomePage } from '../ui/pages/HomePage';
import { ProjectsPage } from '../ui/pages/ProjectsPage';
import { LoginPage } from '../ui/pages/LoginPage';
import { SharePage } from '../ui/pages/SharePage';
import { EditorRoute } from '../ui/pages/EditorRoute';

export function App() {
  const [page, arg] = useRoute();
  const init = useSession((s) => s.init);
  useEffect(() => {
    init();
  }, [init]);

  switch (page) {
    case 'new':
      return <EditorRoute action="new" id={arg} />;
    case 'edit':
      return <EditorRoute action="edit" id={arg} />;
    case 'projects':
      return <ProjectsPage />;
    case 'login':
      return <LoginPage />;
    case 'share':
    case 'view':
      return arg ? <SharePage kind={page} token={arg} /> : <HomePage />;
    default:
      return <HomePage />;
  }
}
