import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import Icon from './Icon';

const LINKS = {
  customer: [
    { to: '/customer/history', label: 'My orders', icon: 'list' },
    { to: '/customer/place-order', label: 'New order', icon: 'plus' },
  ],
  agent: [
    { to: '/agent', label: 'Deliveries', icon: 'truck' },
  ],
  admin: [
    { to: '/admin/orders', label: 'Orders', icon: 'package' },
    { to: '/admin/monitor', label: 'Live monitor', icon: 'radar' },
    { to: '/admin/users', label: 'Users', icon: 'users' },
    { to: '/admin/reports', label: 'Reports', icon: 'chart' },
  ],
};

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 18 18" fill="none">
        <path d="M3 13.5c3 0 3-9 6-9s3 6 6 6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2.4 2.4" />
        <circle cx="3" cy="13.5" r="1.6" fill="#fff" />
        <circle cx="15" cy="10.5" r="2.2" fill="#E8541E" />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const links = user ? LINKS[user.role] || [] : [];
  const initials = user?.name?.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <BrandMark />
          ShipNest
        </Link>

        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end title={l.label}>
              <Icon name={l.icon} />
              <span className="nav-label">{l.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="topbar-right">
          {!user && (
            <>
              <Link to="/login" className="btn btn-ghost">Log in</Link>
              <Link to="/register" className="btn btn-dark">Get started</Link>
            </>
          )}
          {user && (
            <>
              {user.role === 'customer' && <NotificationBell />}
              <span className="user-pill" title={user.email}>
                <span className="avatar">{initials}</span>
                <span className="user-name">{user.name?.split(' ')[0]}</span>
                <span className="user-role">{user.role}</span>
              </span>
              <button className="btn btn-ghost icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
                <Icon name="logout" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
