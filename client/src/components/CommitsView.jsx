import { useState, useEffect } from 'react';
import api from '../services/api.js';
import DiffViewer from './DiffViewer.jsx';

const AVATAR_COLORS = {
  SC: '#3178c6', AK: '#f43f5e', MJ: '#10b981',
  EW: '#f59e0b', DB: '#8b5cf6', JL: '#00d4ff', PP: '#6366f1',
};

function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = (now - date) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function CommitsView({ repoName }) {
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.getCommits(repoName)
      .then(data => setCommits(data.commits || []))
      .catch(() => setCommits([]))
      .finally(() => setLoading(false));
  }, [repoName]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading commits...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📝 Commits</h1>
        <p className="page-subtitle">
          {commits.length} recent commits in <code className="text-mono text-cyan">{repoName}</code>
        </p>
      </div>

      <div className="commit-list">
        {commits.map((commit, i) => {
          const isExpanded = expanded === i;
          const avatarColor = AVATAR_COLORS[commit.author.avatar] || '#6366f1';

          return (
            <div key={i}>
              <div
                className={`commit-item ${isExpanded ? 'expanded' : ''}`}
                onClick={() => setExpanded(isExpanded ? null : i)}
              >
                <div className="commit-avatar" style={{ background: avatarColor }}>
                  {commit.author.avatar}
                </div>
                <div className="commit-body">
                  <div className="commit-message">{commit.message}</div>
                  <div className="commit-meta">
                    <span>{commit.author.login}</span>
                    <span className="commit-sha">{commit.sha.substring(0, 7)}</span>
                    <span>{timeAgo(commit.author.date)}</span>
                  </div>
                </div>
                <div className="commit-stats">
                  <span className="additions">+{commit.stats.additions}</span>
                  <span className="deletions">-{commit.stats.deletions}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                    {commit.files?.length || 0} files
                  </span>
                </div>
              </div>

              {isExpanded && commit.files && commit.files.length > 0 && (
                <div style={{ padding: '0 18px 18px 60px' }}>
                  <DiffViewer files={commit.files} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
