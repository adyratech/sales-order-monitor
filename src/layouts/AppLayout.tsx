import { NavLink, Outlet } from 'react-router';
import { Icon } from '../components/Icon';

export function AppLayout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="currentColor" />
            <path d="M9 10h14M9 16h14M9 22h8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          <span>Sales Order Monitor</span>
        </div>
        <nav aria-label="Main">
          <NavLink to="/" end>
            <Icon name="dashboard" /> Dashboard
          </NavLink>
          <NavLink to="/orders">
            <Icon name="orders" /> Sales orders
          </NavLink>
        </nav>
        <p className="sidebar-note">Read-only view of fictional assessment data.</p>
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
