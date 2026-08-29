import { useState, useEffect } from 'react';
import api from '../services/api.js';

const LANG_COLORS = {
  TypeScript: '#3178c6', JavaScript: '#f7df1e', Go: '#00add8',
  Python: '#3776ab', Shell: '#89e051', HCL: '#5f43e9',
  YAML: '#cb171e', Dockerfile: '#384d54', Rust: '#ce422b',
};

export default function RepoHub({ repo }) {
  const [fileTree, setFileTree] = useState([]);
  const [treeLoading, setTreeLoading] = useState(false);

  useEffect(() => {
    if (!repo) return;
    setTreeLoading(true);
    const owner = repo.full_name?.split('/')[0] || 'devsphere-org';
    api.getFileTree(owner, repo.name)
      .then(data => setFileTree(data.tree || []))
      .catch(() => setFileTree([]))
      .finally(() => setTreeLoading(false));
  }, [repo]);

  if (!repo) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📦</div>
        <div className="empty-state-title">No repository selected</div>
        <div className="empty-state-desc">Select a repository from the navbar to explore.</div>
      </div>
    );
  }

  const languages = repo.languages || {};
  const totalLangBytes = Object.values(languages).reduce((s, v) => s + v, 0) || 1;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏠 Repository Hub</h1>
        <p className="page-subtitle">{repo.full_name} — {repo.description}</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Stars</div>
          <div className="stat-value cyan">{repo.stargazers_count?.toLocaleString()}</div>
          <div className="stat-sub">⭐ Community interest</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Forks</div>
          <div className="stat-value violet">{repo.forks_count?.toLocaleString()}</div>
          <div className="stat-sub">🔱 Active forks</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Open Issues</div>
          <div className="stat-value amber">{repo.open_issues_count}</div>
          <div className="stat-sub">📋 Needs attention</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Health Score</div>
          <div className={`stat-value ${repo.health?.score >= 85 ? 'emerald' : repo.health?.score >= 70 ? 'amber' : 'rose'}`}>
            {repo.health?.score}%
          </div>
          <div className="stat-sub">Coverage: {repo.health?.coverage}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Vulnerabilities</div>
          <div className={`stat-value ${repo.health?.vulnerabilities === 0 ? 'emerald' : 'rose'}`}>
            {repo.health?.vulnerabilities}
          </div>
          <div className="stat-sub">{repo.health?.vulnerabilities === 0 ? '✓ Secure' : '⚠ Review needed'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Watchers</div>
          <div className="stat-value blue">{repo.watchers_count}</div>
          <div className="stat-sub">👁 Monitoring</div>
        </div>
      </div>

      <div className="two-col">
        {/* Languages */}
        <div className="card">
          <div className="card-header">
            <span className="card-title"><span className="card-title-icon">🎨</span> Languages</span>
          </div>
          <div className="language-bar">
            {Object.entries(languages).map(([lang, bytes]) => (
              <div
                key={lang}
                className="language-bar-segment"
                style={{
                  width: `${(bytes / totalLangBytes) * 100}%`,
                  background: LANG_COLORS[lang] || '#6366f1',
                }}
                title={`${lang}: ${((bytes / totalLangBytes) * 100).toFixed(1)}%`}
              />
            ))}
          </div>
          <div className="language-legend">
            {Object.entries(languages).map(([lang, bytes]) => (
              <div key={lang} className="language-legend-item">
                <div className="language-legend-dot" style={{ background: LANG_COLORS[lang] || '#6366f1' }} />
                <span>{lang} {((bytes / totalLangBytes) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Branches */}
        <div className="card">
          <div className="card-header">
            <span className="card-title"><span className="card-title-icon">🌿</span> Branches</span>
            <span className="badge badge-cyan">{repo.branches?.length || 0}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(repo.branches || []).map((branch, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 10px', borderRadius: 6,
                background: branch === repo.default_branch ? 'var(--accent-cyan-dim)' : 'transparent',
                fontSize: 12, fontFamily: 'var(--font-mono)',
              }}>
                <span style={{ color: branch === repo.default_branch ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}>
                  {branch === repo.default_branch ? '★' : '○'}
                </span>
                <span style={{ color: branch === repo.default_branch ? 'var(--accent-cyan)' : 'var(--text-primary)' }}>
                  {branch}
                </span>
                {branch === repo.default_branch && (
                  <span className="badge badge-cyan" style={{ marginLeft: 'auto', fontSize: 9 }}>default</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contributors & Topics */}
      <div className="two-col" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title"><span className="card-title-icon">👥</span> Contributors</span>
          </div>
          <div className="contributors-list">
            {(repo.contributors || []).map((c, i) => {
              const colors = ['#3178c6', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6'];
              return (
                <div key={i} className="contributor">
                  <div className="contributor-avatar" style={{ background: colors[i % colors.length] }}>
                    {c.avatar}
                  </div>
                  <span className="contributor-name">{c.login}</span>
                  <span className="contributor-count">{c.contributions} commits</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title"><span className="card-title-icon">🏷</span> Topics</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(repo.topics || []).map((topic, i) => (
              <span key={i} className="badge badge-blue">{topic}</span>
            ))}
          </div>

          <div style={{ marginTop: 20 }}>
            <div className="card-title" style={{ marginBottom: 8 }}>
              <span className="card-title-icon">📋</span> Repository Info
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <div><strong>Visibility:</strong> {repo.visibility}</div>
              <div><strong>Default Branch:</strong> <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>{repo.default_branch}</code></div>
              <div><strong>Size:</strong> {(repo.size / 1024).toFixed(1)} MB</div>
              <div><strong>Created:</strong> {new Date(repo.created_at).toLocaleDateString()}</div>
              <div><strong>Last Push:</strong> {new Date(repo.pushed_at).toLocaleDateString()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* File Tree */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header">
          <span className="card-title"><span className="card-title-icon">📁</span> File Structure</span>
          <span className="badge badge-cyan">{fileTree.length} items</span>
        </div>
        {treeLoading ? (
          <div className="loading-container" style={{ padding: 30 }}>
            <div className="loading-spinner" />
          </div>
        ) : (
          <div className="file-tree" style={{ maxHeight: 350, overflowY: 'auto' }}>
            {fileTree.slice(0, 60).map((item, i) => {
              const depth = (item.path.match(/\//g) || []).length;
              return (
                <div key={i} className="file-tree-item">
                  <span className="file-tree-indent" style={{ width: depth * 16 }} />
                  <span className="file-tree-icon">
                    {item.type === 'dir' ? '📁' : '📄'}
                  </span>
                  <span>{item.path.split('/').pop()}</span>
                  {item.size > 0 && (
                    <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--text-muted)' }}>
                      {item.size > 1024 ? `${(item.size / 1024).toFixed(1)}KB` : `${item.size}B`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
