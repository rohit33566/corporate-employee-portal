import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const baseLinks = [
  { to: '/', label: 'Dashboard' },
  { to: '/profile', label: 'My Profile' },
  { to: '/leave', label: 'Leave Requests' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/projects', label: 'Projects' },
];

const employeeOnly = [
  { to: '/payroll', label: 'My Payroll' },
  { to: '/attendance', label: 'My Attendance' },
];

const hrLinks = [
  { to: '/employees', label: 'Employees', roles: ['admin', 'hr', 'manager'] },
  { to: '/hr-leave', label: 'Approve Leave', roles: ['admin', 'hr', 'manager'] },
  { to: '/hr-payroll', label: 'Payroll', roles: ['admin', 'hr', 'manager'] },
  { to: '/hr-attendance', label: 'Attendance', roles: ['admin', 'hr', 'manager'] },
  { to: '/record-attendance', label: 'Record Attendance', roles: ['admin', 'hr'] },
];

const adminExtra = [{ to: '/normalization', label: 'DB Normalization', roles: ['admin'] }];

function linksForRole(role) {
  const links = [...baseLinks];
  if (role === 'employee' || role === 'manager') {
    links.push(...employeeOnly);
  }
  [...hrLinks, ...adminExtra].forEach((l) => {
    if (l.roles.includes(role) || role === 'admin') links.push(l);
  });
  return links;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const role = user?.role || 'employee';
  const links = linksForRole(role);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h1>CorpPortal</h1>
        <p className="subtitle">Employee Management</p>
        <nav>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-footer">
          <strong>{user?.username}</strong>
          <span>{role.toUpperCase()}</span>
          <button type="button" className="secondary" style={{ marginTop: '0.75rem', width: '100%' }} onClick={logout}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
