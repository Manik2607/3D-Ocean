import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaBell } from 'react-icons/fa';
import logoImage from '../../Assets/logo.png';

const Header = () => {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [backendConnected, setBackendConnected] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const intervalId = setInterval(() => setCurrentDateTime(new Date()), 60000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const checkBackend = async () => {
      try {
        const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";
        const rootUrl = apiUrl.replace(/\/api\/v1\/?$/, "");
        const res = await fetch(`${rootUrl}/health`);
        if (isMounted) {
          setBackendConnected(res.ok);
        }
      } catch (err) {
        if (isMounted) {
          setBackendConnected(false);
        }
      }
    };
    checkBackend();
    const intervalId = setInterval(checkBackend, 30000);
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const formatDateTime = (date) => {
    const optionsDate = { month: 'short', day: 'numeric' };
    const optionsTime = { hour: '2-digit', minute: '2-digit' };
    return `${date.toLocaleDateString([], optionsDate)}, ${date.toLocaleTimeString([], optionsTime)}`;
  };

  const navItems = [
    { to: '/', label: 'Dashboard' },
    { to: '/explorer', label: '3D Explorer' },
    { to: '/comparison', label: 'Model vs Obs' },
    { to: '/alerts', label: 'Alerts' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/data', label: 'Catalog' },
    { to: '/about', label: 'About' },
  ];

  return (
    <header className="app-header">
      {/* Left: Logo + Title */}
      <div className="header-brand">
        <img src={logoImage} alt="INCOIS" className="header-logo" />
        <div>
          <h1 className="header-title">INCOIS Ocean Visualizer</h1>
          <p className="header-subtitle">MoES Data Platform</p>
        </div>
      </div>

      {/* Center: Navigation */}
      <nav className="header-nav">
        {navItems.map(({ to, label }) => (
          <Link
            key={label}
            to={to}
            className={`header-nav-link ${location.pathname === to ? 'header-nav-active' : ''}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* Right: Status + Actions */}
      <div className="header-actions">
        <span className="header-datetime">
          {formatDateTime(currentDateTime)}
        </span>

        <div className="header-status-dot" title={backendConnected ? "Connected" : "Reconnecting..."}>
          <span className={`status-indicator ${backendConnected ? 'status-online' : 'status-offline'}`} />
          <span className="status-label">
            {backendConnected ? "Live" : "..."}
          </span>
        </div>

        {/* Notification */}
        <div className="relative">
          <button
            onClick={() => setDropdownVisible(!dropdownVisible)}
            className="header-bell-btn"
            aria-label="Notifications"
          >
            <FaBell />
          </button>
          {dropdownVisible && (
            <div className="header-dropdown">
              <Link to="/alerts" className="header-dropdown-item" onClick={() => setDropdownVisible(false)}>
                Marine Hazard Alerts
              </Link>
              <Link to="/explorer" className="header-dropdown-item" onClick={() => setDropdownVisible(false)}>
                Fleet Explorer
              </Link>
              <Link to="/about" className="header-dropdown-item" onClick={() => setDropdownVisible(false)}>
                About Project
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
