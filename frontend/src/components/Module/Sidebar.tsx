import React from 'react';
import './Sidebar.css';

interface SidebarProps {
  activeModule: 'qa' | 'issue' | 'export';
  onModuleChange: (module: 'qa' | 'issue' | 'export') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeModule, onModuleChange }) => {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <div className="nav-section">
          <h2 className="nav-title">Modules</h2>
          <button
            className={`nav-item ${activeModule === 'qa' ? 'active' : ''}`}
            onClick={() => onModuleChange('qa')}
            title="Data Analysis & Q&A"
          >
            <span className="nav-icon">💬</span>
            <span className="nav-label">Q&A Analysis</span>
          </button>
          <button
            className={`nav-item ${activeModule === 'issue' ? 'active' : ''}`}
            onClick={() => onModuleChange('issue')}
            title="Data Quality Issues"
          >
            <span className="nav-icon">⚠️</span>
            <span className="nav-label">Issue Detection</span>
          </button>
          <button
            className={`nav-item ${activeModule === 'export' ? 'active' : ''}`}
            onClick={() => onModuleChange('export')}
            title="Export Data"
          >
            <span className="nav-icon">📥</span>
            <span className="nav-label">Export Data</span>
          </button>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
