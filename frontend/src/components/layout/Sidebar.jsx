import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard'   },
  { to: '/editor',    icon: '✦', label: 'New Content'  },
  { to: '/outputs',   icon: '◈', label: 'Outputs'      },
  { to: '/brand',     icon: '◉', label: 'Brand Voice'  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  const limit = user?.plan === 'agency' ? null : user?.plan === 'pro' ? 100 : 10;
  const used  = user?.usage?.repurposesThisMonth || 0;
  const pct   = limit ? Math.min((used / limit) * 100, 100) : 0;

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <div className="sidebar__logo-mark">R</div>
        <div className="sidebar__logo-text">
          <span className="sidebar__logo-name">Repurify</span>
          <span className="sidebar__logo-sub">AI</span>
        </div>
      </div>

      <nav className="sidebar__nav">
        <p className="sidebar__nav-label">Menu</p>
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              ['sidebar__nav-item', isActive ? 'sidebar__nav-item--active' : ''].join(' ')
            }
          >
            <span className="sidebar__nav-icon">{icon}</span>
            <span className="sidebar__nav-label-text">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__bottom">
        {limit && (
          <div className="sidebar__usage">
            <div className="sidebar__usage-row">
              <span className="sidebar__usage-label">Monthly usage</span>
              <span className="sidebar__usage-count">{used}/{limit}</span>
            </div>
            <div className="sidebar__usage-bar">
              <div className="sidebar__usage-fill"
                style={{ width: `${pct}%`, background: pct > 85 ? 'var(--red)' : 'var(--accent)' }} />
            </div>
          </div>
        )}

        <div className="sidebar__plan-row">
          <span className="sidebar__plan-badge">{user?.plan || 'free'}</span>
          {user?.plan === 'free' && (
            <button className="sidebar__upgrade" onClick={() => navigate('/pricing')}>
              Upgrade ↗
            </button>
          )}
        </div>

        <div className="sidebar__user">
          <div className="sidebar__avatar">{initials}</div>
          <div className="sidebar__user-info">
            <p className="sidebar__user-name truncate">{user?.name || 'User'}</p>
            <p className="sidebar__user-email truncate">{user?.email || ''}</p>
          </div>
          <button className="sidebar__logout" onClick={handleLogout} title="Sign out">⎋</button>
        </div>
      </div>
    </aside>
  );
}
