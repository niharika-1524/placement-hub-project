import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { pathname } = useLocation();

  return (
    <div className="app">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-main">
        <Navbar search={search} onSearch={setSearch} onMenu={() => setMenuOpen(true)} />
        <main className="app-content">
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<p className="loading">Loading...</p>}>
              <Outlet context={{ search }} />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}