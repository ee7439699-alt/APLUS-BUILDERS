import React, { useState, useEffect } from 'react';
import { PublicApp } from './components/public/PublicApp';
import { AdminApp } from './components/admin/AdminApp';
import { ErrorBoundary } from './components/ErrorBoundary';

/**
 * Checks whether the current URL route targets the Private Admin Portal
 */
function isCurrentRouteAdmin(): boolean {
  try {
    const hash = window.location.hash.toLowerCase();
    const pathname = window.location.pathname.toLowerCase();
    const search = window.location.search.toLowerCase();

    return (
      hash.startsWith('#admin') ||
      pathname.startsWith('/admin') ||
      search.includes('portal=admin') ||
      search.includes('mode=admin') ||
      search.includes('admin=true')
    );
  } catch {
    return false;
  }
}

export function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isCurrentRouteAdmin());

  // Listen to route and hash changes
  useEffect(() => {
    const handleLocationChange = () => {
      setIsAdminRoute(isCurrentRouteAdmin());
    };

    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);

    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  const navigateToAdmin = () => {
    window.location.hash = '#admin';
    setIsAdminRoute(true);
  };

  const navigateToPublic = () => {
    window.location.hash = '';
    try {
      if (window.location.pathname.startsWith('/admin')) {
        window.history.pushState(null, '', '/');
      }
    } catch {
      // ignore
    }
    setIsAdminRoute(false);
  };

  return (
    <ErrorBoundary sectionName="TourBots Master Application">
      {isAdminRoute ? (
        <AdminApp onNavigateToPublicApp={navigateToPublic} />
      ) : (
        <PublicApp />
      )}
    </ErrorBoundary>
  );
}

export default App;
