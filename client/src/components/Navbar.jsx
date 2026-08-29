import { useState, useRef, useEffect } from 'react';

const LANG_COLORS = {
  TypeScript: '#3178c6',
  JavaScript: '#f7df1e',
  Go: '#00add8',
  Python: '#3776ab',
  Rust: '#ce422b',
  Ruby: '#cc342d',
};

export default function Navbar({ repos, activeRepo, onRepoChange, onSettingsClick, serviceStatus }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const isDemo = serviceStatus.github === 'demo';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo">◆</div>
        <span className="navbar-title">DevSphere</span>
      </div>

      <div className="navbar-center">
        <div
          ref={dropRef}
          className={`repo-switcher ${dropdownOpen ? 'open' : ''}`}
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          <span style={{ fontSize: 14 }}>📦</span>
          <span className="repo-switcher-name">{activeRepo?.name || 'Select repo'}</span>
          <span className="repo-switcher-icon">▾</span>
          {dropdownOpen && (
            <div className="repo-dropdown" onClick={(e) => e.stopPropagation()}>
              {repos.map((repo) => (
                <div
                  key={repo.id}
                  className={`repo-dropdown-item ${activeRepo?.id === repo.id ? 'active' : ''}`}
                  onClick={() => { onRepoChange(repo); setDropdownOpen(false); }}
                >
                  <div
                    className="repo-dropdown-lang"
                    style={{ background: LANG_COLORS[repo.language] || '#6366f1' }}
                  />
                  <div>
                    <div className="repo-dropdown-name">{repo.name}</div>
                    <div className="repo-dropdown-desc">{repo.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="navbar-actions">
        <span className={`mode-badge ${isDemo ? 'demo' : 'live'}`}>
          {isDemo ? '◦ Demo' : '● Live'}
        </span>
        <button className="nav-btn" onClick={onSettingsClick} title="Settings">
          ⚙
        </button>
      </div>
    </nav>
  );
}
