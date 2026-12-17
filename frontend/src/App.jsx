import React, { useState, useEffect, lazy, Suspense } from 'react';
import POS from './pages/POS';
import Login from './pages/Login';
import { useAuth } from './hooks/useAuth';

// Backoffice modules lazily loaded per ADR-009 (bundle-dynamic-imports)
const SalesHistory = lazy(() => import('./pages/SalesHistory'));
const Catalog = lazy(() => import('./pages/Catalog'));
const Inventory = lazy(() => import('./pages/Inventory'));
const Customers = lazy(() => import('./pages/Customers'));
const Suppliers = lazy(() => import('./pages/Suppliers'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));
const Staff = lazy(() => import('./pages/Staff'));

function ViewLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-[#FAF8F5] text-stone-500 gap-3 font-sans">
      <div className="w-8 h-8 rounded-full border-2 border-stone-200 border-t-[#D97706] animate-spin" />
      <span className="text-xs font-semibold tracking-wide text-stone-600">Loading workspace...</span>
    </div>
  );
}

export function App() {
  const { user, loading, logout } = useAuth();

  // Restore persisted active screen on refresh:
  // If user has a valid saved session, restore their exact screen across refreshes.
  // If unauthenticated or no session, strictly stay on 'login'.
  const [activeScreen, setActiveScreen] = useState(() => {
    try {
      const savedUser = localStorage.getItem('copper_crema_user');
      const savedToken = localStorage.getItem('copper_crema_token');
      if (!savedToken || !savedUser) {
        return 'login';
      }

      const savedScreen = localStorage.getItem('cc_active_screen');
      const validScreens = [
        'pos',
        'dashboard',
        'sales',
        'catalog',
        'inventory',
        'customers',
        'suppliers',
        'settings',
        'staff',
      ];
      if (savedScreen && validScreens.includes(savedScreen)) {
        return savedScreen;
      }

      const parsedUser = JSON.parse(savedUser);
      return parsedUser.role_code === 'ADMIN' ? 'dashboard' : 'pos';
    } catch {
      return 'login';
    }
  });

  // Ensure activeScreen transitions to 'login' and clears stored screen when unauthenticated
  useEffect(() => {
    if (!loading && !user) {
      setActiveScreen('login');
      try {
        localStorage.removeItem('cc_active_screen');
      } catch {}
    }
  }, [user, loading]);

  const handleNavigate = (target) => {
    if (target === 'logout' || target === 'login') {
      logout();
      try {
        localStorage.removeItem('cc_active_screen');
      } catch {}
      setActiveScreen('login');
      return;
    }

    try {
      localStorage.setItem('cc_active_screen', target);
    } catch {}
    setActiveScreen(target);
  };

  // 1. Initial auth verification loading state
  if (loading) {
    return <ViewLoader />;
  }

  // 2. Unauthenticated state: always render Login
  if (!user || activeScreen === 'login') {
    return <Login onNavigate={handleNavigate} />;
  }

  // 3. Render Fullscreen POS Register Terminal (Front-of-House)
  if (activeScreen === 'pos') {
    return <POS onNavigate={handleNavigate} />;
  }

  // 4. Backoffice Modules (Unified Suspense Boundary per Vercel React Best Practices)
  return (
    <Suspense fallback={<ViewLoader />}>
      {activeScreen === 'sales' && <SalesHistory onNavigate={handleNavigate} />}
      {activeScreen === 'catalog' && <Catalog onNavigate={handleNavigate} />}
      {activeScreen === 'inventory' && <Inventory onNavigate={handleNavigate} />}
      {activeScreen === 'customers' && <Customers onNavigate={handleNavigate} />}
      {activeScreen === 'suppliers' && <Suppliers onNavigate={handleNavigate} />}
      {activeScreen === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
      {activeScreen === 'settings' && <Settings onNavigate={handleNavigate} />}
      {activeScreen === 'staff' && <Staff onNavigate={handleNavigate} />}
      {!['sales', 'catalog', 'inventory', 'customers', 'suppliers', 'dashboard', 'settings', 'staff'].includes(activeScreen) && (
        <Dashboard onNavigate={handleNavigate} />
      )}
    </Suspense>
  );
}

export default App;
