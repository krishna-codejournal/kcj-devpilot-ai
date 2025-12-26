import React from 'react';
import './Header.css';

const Header: React.FC = () => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="logo-section">
          <h1 className="app-title">DevPilot AI</h1>
          <p className="app-tagline">Enterprise AI Developer Productivity Platform</p>
        </div>
        <div className="header-controls">
          <button className="help-btn" title="Help">?</button>
          <button className="settings-btn" title="Settings">⚙️</button>
        </div>
      </div>
    </header>
  );
};

export default Header;
