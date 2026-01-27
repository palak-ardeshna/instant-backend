import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FaCog, FaSignOutAlt, FaRocket } from 'react-icons/fa';
import ProfileAvatar from './ProfileAvatar';
import './Topbar.css';

export default function Topbar({ user, onLogout }) {
  const [showMenu, setShowMenu] = useState(false);
  const location = useLocation();

  const getPageName = () => {
    const path = location.pathname;
    const names = {
      '/dashboard': 'Master Control',
      '/api-generator': 'Forge Lab',
      '/users': 'System Users',
      '/backends': 'Engine Core',
      '/settings': 'Configuration'
    };
    return names[path] || 'Dashboard';
  };

  return (
    <header className="topbar">
      <div className="topbar-glass-inner">
        <div className="topbar-right">
          <div className="profile-container">
            <button
              className="profile-btn-premium"
              onClick={() => setShowMenu(!showMenu)}
            >
              <ProfileAvatar user={user} size={36} />
            </button>

            {showMenu && (
              <div className="glass-dropdown profile-menu">
                <div className="user-header-premium">
                  <h4>{user?.username}</h4>
                  <p>{user?.email}</p>
                </div>
                <div className="dropdown-items">
                  <button className="dropdown-item">
                    <FaCog /> <span>Settings</span>
                  </button>
                  <button className="dropdown-item logout" onClick={onLogout}>
                    <FaSignOutAlt /> <span>Exit System</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
