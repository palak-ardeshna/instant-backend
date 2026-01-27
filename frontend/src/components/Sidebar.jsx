import { NavLink } from 'react-router-dom';
import {
  FaHome,
  FaCode,
  FaUsers,
  FaCog,
  FaSignOutAlt,
  FaServer,
  FaTrophy
} from 'react-icons/fa';
import ProfileAvatar from './ProfileAvatar';
import './Sidebar.css';

export default function Sidebar({ user, onLogout }) {
  // Simplified logic for gamification (mocking XP/Level)
  const userLevel = 5;
  const xpProgress = 65; // 65% to next level

  const getMenuItems = () => {
    const commonItems = [
      { path: '/dashboard', icon: <FaHome />, label: 'Dashboard' },
      { path: '/backends', icon: <FaServer />, label: 'My Backends' },
    ];

    const adminItems = [
      { path: '/api-generator', icon: <FaCode />, label: 'API Generator' },
      { path: '/users', icon: <FaUsers />, label: 'Users' },
      { path: '/settings', icon: <FaCog />, label: 'Settings' },
    ];

    return user?.isAdmin ? [...commonItems, ...adminItems] : commonItems;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <FaCode className="logo-icon" />
          <span className="logo-text">BACK-GEN</span>
        </div>
      </div>

      <div className="level-card">
        <div className="level-badge">
          <FaTrophy />
          <span>Lvl {userLevel}</span>
        </div>
        <div className="xp-container">
          <div className="xp-label">
            <span>Developer XP</span>
            <span>{xpProgress}%</span>
          </div>
          <div className="xp-bar">
            <div className="xp-progress" style={{ width: `${xpProgress}%` }}></div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {getMenuItems().map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? 'sidebar-link active' : 'sidebar-link'
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user-mini">
          <ProfileAvatar user={user} size={32} />
          <div className="user-text">
            <span className="username">{user?.username}</span>
            <span className="role">{user?.isAdmin ? 'Arch-Admin' : 'Developer'}</span>
          </div>
        </div>
        {onLogout && (
          <button className="logout-btn-minimal" onClick={onLogout} title="Logout">
            <FaSignOutAlt />
          </button>
        )}
      </div>
    </aside>
  );
} 