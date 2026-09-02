const NAV_ITEMS = [
  { section: 'Intelligence' },
  { id: 'repo-hub', icon: '🏠', label: 'Repository Hub' },
  { id: 'ask-ai', icon: '✨', label: 'Ask AI' },
  { id: 'code-search', icon: '🔎', label: 'Code Search' },
  { id: 'commits', icon: '📝', label: 'Commits' },
  { id: 'code-review', icon: '🔍', label: 'Code Review' },
  { section: 'Tools' },
  { id: 'bug-investigator', icon: '🐛', label: 'Bug Investigator' },
  { id: 'test-doc-gen', icon: '🧪', label: 'Tests & Docs' },
  { id: 'mcp-hub', icon: '🔌', label: 'MCP Server' },
  { section: 'Operations' },
  { id: 'cicd', icon: '🚀', label: 'CI/CD Monitor' },
  { id: 'webhooks', icon: '⚡', label: 'Webhooks' },
];

const LANG_COLORS = {
  JavaScript: '#f7df1e',
  React: '#61dafb',
  Node: '#339933',
  Express: '#ffffff',
  MongoDB: '#13aa52',
};

export default function Sidebar({ activeView, onViewChange, repo }) {
  const healthScore = repo?.health?.score || 0;
  const healthColor = healthScore >= 85 ? 'good' : healthScore >= 70 ? 'warning' : 'error';

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        {repo && (
          <div className="sidebar-repo-info">
            <div
              className="sidebar-repo-lang"
              style={{ background: LANG_COLORS[repo.language] || '#6366f1' }}
            >
              {repo.language?.substring(0, 2) || '??'}
            </div>
            <div>
              <div className="sidebar-repo-name">{repo.name}</div>
              <div className="sidebar-repo-desc">{repo.description?.substring(0, 40)}...</div>
            </div>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item, i) => {
          if (item.section) {
            return (
              <div key={i} className="sidebar-section-label">
                {item.section}
              </div>
            );
          }
          return (
            <div
              key={item.id}
              className={`sidebar-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => onViewChange(item.id)}
            >
              <span className="sidebar-item-icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-health">
          <span className={`health-dot ${healthColor}`} />
          <span>Health: {healthScore}%</span>
          <span style={{ marginLeft: 'auto', fontSize: 10 }}>
            Coverage: {repo?.health?.coverage || 'N/A'}
          </span>
        </div>
      </div>
    </aside>
  );
}
