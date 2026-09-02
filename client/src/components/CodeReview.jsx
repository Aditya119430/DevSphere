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
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function CodeReview({ repoName }) {
  const [prs, setPrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPR, setSelectedPR] = useState(null);
  const [review, setReview] = useState(null);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getPullRequests(repoName)
      .then(data => {
        setPrs(data.pullRequests || []);
        setSelectedPR(null);
        setReview(null);
      })
      .catch(() => setPrs([]))
      .finally(() => setLoading(false));
  }, [repoName]);

  const handleSelectPR = (pr) => {
    setSelectedPR(pr);
    // Load existing review if available
    if (pr.aiReview) {
      setReview(pr.aiReview);
    } else {
      setReview(null);
    }
  };

  const handleReview = async () => {
    if (!selectedPR) return;
    setReviewing(true);
    try {
      const data = await api.reviewPR(selectedPR);
      setReview(data.review);
    } catch (err) {
      console.error('Review failed:', err);
    } finally {
      setReviewing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 8) return 'var(--accent-emerald)';
    if (score >= 6) return 'var(--accent-amber)';
    return 'var(--accent-rose)';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading pull requests...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🔍 Code Review</h1>
        <p className="page-subtitle">
          AI-powered pull request review for <code className="text-mono text-cyan">{repoName}</code>
        </p>
      </div>

      {!selectedPR ? (
        <div className="pr-list">
          {prs.map((pr, i) => {
            const avatarColor = AVATAR_COLORS[pr.author.avatar] || '#6366f1';
            return (
              <div key={i} className="pr-card" onClick={() => handleSelectPR(pr)}>
                <div className="pr-header">
                  <span className="pr-number">#{pr.number}</span>
                  <span className="pr-title">{pr.title}</span>
                  <span className={`pr-state ${pr.state}`}>{pr.state}</span>
                </div>
                <div className="pr-meta">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{
                      width: 18, height: 18, borderRadius: '50%', background: avatarColor,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontWeight: 700, color: 'white',
                    }}>{pr.author.avatar}</span>
                    {pr.author.login}
                  </span>
                  <span>{pr.base} ← {pr.head}</span>
                  <span>{timeAgo(pr.updated_at)}</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    <span style={{ color: 'var(--accent-emerald)' }}>+{pr.additions}</span>
                    {' / '}
                    <span style={{ color: 'var(--accent-rose)' }}>-{pr.deletions}</span>
                  </span>
                  <div className="pr-labels">
                    {(pr.labels || []).slice(0, 3).map((label, j) => (
                      <span key={j} className="pr-label">{label}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          {/* Back button */}
          <button className="btn btn-ghost mb-md" onClick={() => { setSelectedPR(null); setReview(null); }}>
            ← Back to Pull Requests
          </button>

          {/* PR Info */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <span className="pr-number" style={{ fontSize: 16 }}>#{selectedPR.number}</span>
              <h2 style={{ fontSize: 18, fontWeight: 700, flex: 1 }}>{selectedPR.title}</h2>
              <span className={`pr-state ${selectedPR.state}`}>{selectedPR.state}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
              {selectedPR.body?.replace(/\\n/g, '\n').split('\n').map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span className="badge badge-cyan">{selectedPR.changed_files || selectedPR.files?.length || 0} files</span>
              <span className="badge badge-emerald">+{selectedPR.additions}</span>
              <span className="badge badge-rose">-{selectedPR.deletions}</span>
              {selectedPR.mergeable && <span className="badge badge-emerald">✓ Mergeable</span>}
              <button
                className="btn btn-primary"
                style={{ marginLeft: 'auto' }}
                onClick={handleReview}
                disabled={reviewing}
              >
                {reviewing ? '◌ Reviewing...' : '🤖 Run AI Review'}
              </button>
            </div>
          </div>

          {/* Changed Files */}
          {selectedPR.files && selectedPR.files.length > 0 && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <span className="card-title"><span className="card-title-icon">📝</span> Changed Files</span>
              </div>
              <DiffViewer files={selectedPR.files} />
            </div>
          )}

          {/* AI Review */}
          {reviewing && (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <div className="typing-indicator" style={{ justifyContent: 'center' }}>
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
              <div className="text-sm text-muted" style={{ marginTop: 8 }}>
                AI is reviewing the code changes...
              </div>
            </div>
          )}

          {review && !reviewing && (
            <div className="review-panel">
              <div className="review-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="review-title">
                  🤖 AI Review
                  <span className={`badge ${review.verdict === 'approve' ? 'badge-emerald' : review.verdict === 'request_changes' ? 'badge-rose' : 'badge-amber'}`} style={{ marginLeft: 8 }}>
                    {review.verdict === 'approve' ? '✓ Approved' : review.verdict === 'request_changes' ? '✕ Changes Requested' : '💬 Comment'}
                  </span>
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={async () => {
                      try {
                        const issueTitle = `[PR #${selectedPR.number} Findings]: ${selectedPR.title}`;
                        const commentsList = (review.comments || [])
                          .map(c => `- **${c.file}:${c.line}**: ${c.body}`)
                          .join('\n');
                        const issueBody = `### Review Findings on PR #${selectedPR.number}\n**Verdict:** ${review.verdict}\n\n**Summary:**\n${review.summary}\n\n### Detailed Inline Comments\n${commentsList || 'No inline comments.'}\n\n---\n*Auto-generated from DevSphere AI Code Review*`;
                        
                        const res = await api.createIssue(repoName, {
                          title: issueTitle,
                          body: issueBody,
                          labels: ['code-review', 'ai-investigated', 'p2-medium'],
                        });
                        alert(`🚀 GitHub Issue #${res.issue.number} created successfully for PR findings!`);
                      } catch (err) {
                        alert(`Failed to create issue: ${err.message}`);
                      }
                    }}
                  >
                    📋 File Issue for Findings
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      try {
                        await api.sendNotification({
                          channel: 'discord',
                          title: `PR #${selectedPR.number} Review: ${selectedPR.title}`,
                          message: review.summary,
                          severity: review.verdict === 'request_changes' ? 'critical' : 'info',
                          repo: repoName,
                          details: {
                            author: selectedPR.author?.name || 'Contributor',
                            action: review.verdict === 'request_changes' ? 'Changes requested by AI Reviewer' : 'Approved by AI Reviewer',
                          },
                        });
                        alert('📢 Review summary dispatched to Discord & Slack!');
                      } catch (err) {
                        alert(`Failed to send alert: ${err.message}`);
                      }
                    }}
                  >
                    📢 Broadcast Alert
                  </button>
                </div>
              </div>
              <div className="review-body">
                <div className="review-summary">{review.summary}</div>

                {review.score && (
                  <div className="review-scores">
                    {Object.entries(review.score).map(([key, val]) => (
                      <div key={key} className="review-score">
                        <div className="review-score-label">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                        <div className="review-score-value" style={{ color: getScoreColor(val) }}>
                          {val}<span style={{ fontSize: 12, color: 'var(--text-muted)' }}>/10</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {review.comments && review.comments.length > 0 && (
                  <div className="review-comments">
                    <div className="card-title" style={{ marginBottom: 8 }}>
                      <span className="card-title-icon">💬</span> Review Comments ({review.comments.length})
                    </div>
                    {review.comments.map((comment, i) => (
                      <div key={i} className="review-comment">
                        <span className="review-comment-severity">
                          {comment.severity === 'error' ? '🔴' : comment.severity === 'warning' ? '🟡' : '💡'}
                        </span>
                        <div>
                          <div className="review-comment-file">
                            {comment.file}:{comment.line}
                          </div>
                          <div>{comment.body}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
