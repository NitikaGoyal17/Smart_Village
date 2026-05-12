import { Link, NavLink } from 'react-router-dom';
import { clearAuth } from '../utils/auth';

const defaultLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/infrastructure', label: 'Infrastructure' },
  { to: '/schemes', label: 'Schemes' },
  { to: '/complaint', label: 'Complaint' },
  { to: '/complaints-list', label: 'Complaints List' },
  { to: '/villagers', label: 'Villagers' },
  { to: '/contacts', label: 'Contacts' },
  { to: '/about', label: 'About' },
  { to: '/admin', label: 'Admin' },
];

export default function TopNav({ user }) {
  const initials = (user?.name || 'User')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const logout = () => {
    clearAuth(true);
  };

  return (
    <nav className="topnav">
      <Link className="tnav-brand" to="/dashboard">
        🌾 <span>Smart Village</span>
      </Link>

      <div className="tnav-links">
        {defaultLinks.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            {item.label}
          </NavLink>
        ))}
      </div>

      <div className="tnav-right">
        <div className="tnav-user">
          <div className="tnav-avatar">{initials}</div>
          <span>{user?.name?.split(' ')[0] || 'User'}</span>
        </div>
        <button className="tnav-logout" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
