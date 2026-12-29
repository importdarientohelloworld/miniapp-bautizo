import { useEffect, useState } from 'react';
import { AdminPage } from './pages/AdminPage';
import { InvitationPage } from './pages/InvitationPage';

function isAdminHash() {
  const hash = window.location.hash || '';
  return hash.toLowerCase().startsWith('#/admin');
}

export default function App() {
  const [showAdmin, setShowAdmin] = useState(() => isAdminHash());

  useEffect(() => {
    const handleHashChange = () => {
      setShowAdmin(isAdminHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return showAdmin ? <AdminPage /> : <InvitationPage />;
}
