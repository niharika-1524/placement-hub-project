import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, Bell } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { formatDate, formatTime, upcomingInterviews } from '../utils/format.js';
import '../styles/Navbar.css';

export default function Navbar({ search, onSearch, onMenu }) {
  const [showAlerts, setShowAlerts] = useState(false);
  const { pathname } = useLocation();
  const { interviews, profile } = useData();
  const upcoming = upcomingInterviews(interviews);

  return (
    <header className="navbar">
      <button className="navbar-menu" onClick={onMenu} aria-label="Open menu">
        <Menu size={22} />
      </button>

      {pathname === '/' && (
        <label className="navbar-search">
          <Search size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search company or role"
            aria-label="Search applications"
          />
        </label>
      )}

      <div className="navbar-actions">
        <div className="navbar-alerts">
          <button
            className="navbar-bell"
            onClick={() => setShowAlerts((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={showAlerts}
          >
            <Bell size={20} />
            {upcoming.length > 0 && <span className="navbar-dot" />}
          </button>

          {showAlerts && (
            <div className="navbar-dropdown">
              <h4>Upcoming interviews</h4>
              {upcoming.length === 0 && <p>No notifications.</p>}
              {upcoming.slice(0, 4).map((item) => (
                <p key={item.id}>
                  <strong>{item.company}</strong>: {item.round}, {formatDate(item.date)}, {formatTime(item.time)}
                </p>
              ))}
            </div>
          )}
        </div>

        <Link to="/profile" className="navbar-profile">
          <span className="navbar-avatar">{profile.name.charAt(0).toUpperCase()}</span>
          <span className="navbar-user">
            <strong>{profile.name}</strong>
            <small>Student</small>
          </span>
        </Link>
      </div>
    </header>
  );
}