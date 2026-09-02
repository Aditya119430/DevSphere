import React, { useState, useEffect } from 'react';
import api from '../services/api.js';

function renderMarkdown(text) {
  if (!text) return '';
  let html = text
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');
  html = html.replace(/((<li>.*?<\/li>(<br>)?)+)/g, '<ul>$1</ul>');
  return html;
}

function formatDuration(seconds) {
  if (!seconds) return '—';
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

function formatLogLine(line) {
  if (line.includes('✓') || line.includes('passed')) return 'log-line-pass';
  if (line.includes('✗') || line.includes('FAIL') || line.includes('Error') || line.includes('race')) return 'log-line-fail';
  if (line.includes('warn') || line.includes('WARNING')) return 'log-line-warn';
  if (line.match(/^\[?\d{4}-/)) return 'log-line-time';
  return '';
}

export default function CicdMonitor({ repoName }) {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [analysis, setAnalysis] = useState({});
  const [analyzing, setAnalyzing] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.getCICD(repoName)
      .then(data => setRuns(data.runs || []))
      .catch(() => setRuns([]))
      .finally(() => setLoading(false));
  }, [repoName]);

  const handleAnalyze = async (run, jobWithLogs) => {
    if (!jobWithLogs?.logs) return;
    const key = `${run.id}-${jobWithLogs.name}`;
    setAnalyzing(key);
    try {
      const data = await api.analyzeBuild(jobWithLogs.logs, {
        repo: repoName, workflow: run.name, job: jobWithLogs.name, branch: run.head_branch,
      });
      setAnalysis(prev => ({ ...prev, [key]: data }));
    } catch (err) {
      console.error('Analysis failed:', err);
    } finally {
      setAnalyzing(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading CI/CD pipelines...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🚀 CI/CD Monitor</h1>
        <p className="page-subtitle">
          Pipeline runs & AI build failure analysis for <code className="text-mono text-cyan">{repoName}</code>
        </p>
      </div>

      <div className="pipeline-list">
        {runs.map((run, i) => {
          const isExpanded = expanded === i;
          const failedJobs = (run.jobs || []).filter(j => j.conclusion === 'failure');
          const passedJobs = (run.jobs || []).filter(j => j.conclusion === 'success');

          return (
            <div key={i} className="pipeline-card">
              <div className="pipeline-header" onClick={() => setExpanded(isExpanded ? null : i)}>
                <div className="pipeline-title">
                  <div className={`pipeline-status-icon ${run.conclusion || 'pending'}`}>
                    {run.conclusion === 'success' ? '✓' : run.conclusion === 'failure' ? '✕' : '◌'}
                  </div>
                  <div>
                    <div className="pipeline-name">{run.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>
                      #{run.run_number} · {run.event} on <span className="text-mono">{run.head_branch}</span>
                    </div>
                  </div>
                </div>
                <div className="pipeline-meta">
                  <span className="commit-sha">{run.head_sha}</span>
                  <span>{new Date(run.created_at).toLocaleDateString()}</span>
                  <span style={{
                    color: run.conclusion === 'success' ? 'var(--accent-emerald)' : run.conclusion === 'failure' ? 'var(--accent-rose)' : 'var(--accent-amber)',
                    fontWeight: 600,
                  }}>
                    {run.conclusion || run.status}
                  </span>
                </div>
              </div>

              {/* Stage Visualization */}
              {run.jobs && run.jobs.length > 0 && (
                <div className="pipeline-stages">
                  {run.jobs.map((job, j) => {
                    const color = job.conclusion === 'success' ? 'var(--accent-emerald)'
                      : job.conclusion === 'failure' ? 'var(--accent-rose)'
                      : job.conclusion === 'skipped' ? 'var(--text-muted)'
                      : 'var(--accent-amber)';
                    return (
                      <React.Fragment key={j}>
                        {j > 0 && (
                          <div className="pipeline-stage-line" style={{ background: color }} />
                        )}
                        <div
                          className="pipeline-stage-dot"
                          style={{ borderColor: color, color, background: `${color}15` }}
                          title={`${job.name}: ${job.conclusion || 'pending'}`}
                        >
                          {job.conclusion === 'success' ? '✓' : job.conclusion === 'failure' ? '✕' : job.conclusion === 'skipped' ? '—' : '◌'}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              {isExpanded && (
                <div className="pipeline-jobs">
                  {(run.jobs || []).map((job, j) => {
                    const statusColor = job.conclusion === 'success' ? 'var(--accent-emerald)'
                      : job.conclusion === 'failure' ? 'var(--accent-rose)'
                      : job.conclusion === 'skipped' ? 'var(--text-muted)'
                      : 'var(--accent-amber)';
                    const analysisKey = `${run.id}-${job.name}`;
                    const jobAnalysis = analysis[analysisKey];

                    return (
                      <div key={j}>
                        <div className="pipeline-job">
                          <div className="pipeline-job-status" style={{ background: statusColor }} />
                          <span className="pipeline-job-name">{job.name}</span>
                          <span className="pipeline-job-duration">{formatDuration(job.duration)}</span>
                          <span className={`badge ${job.conclusion === 'success' ? 'badge-emerald' : job.conclusion === 'failure' ? 'badge-rose' : 'badge-amber'}`} style={{ fontSize: 10 }}>
                            {job.conclusion || 'pending'}
                          </span>
                          {job.logs && (
                            <button
                              className="btn btn-sm btn-secondary"
                              onClick={() => handleAnalyze(run, job)}
                              disabled={analyzing === analysisKey}
                              style={{ marginLeft: 4 }}
                            >
                              {analyzing === analysisKey ? '◌' : '🤖'} Analyze
                            </button>
                          )}
                        </div>
                        {job.logs && isExpanded && (
                          <div className="pipeline-logs">
                            {job.logs.split('\n').map((line, k) => (
                              <div key={k} className={formatLogLine(line)}>{line}</div>
                            ))}
                          </div>
                        )}
                        {jobAnalysis && (
                          <div style={{ padding: '12px 12px 12px 26px', background: 'rgba(255,255,255,0.02)', borderRadius: 6, margin: '8px 0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                              <span className="badge badge-violet">🤖 AI Diagnosis & Failure Root Cause</span>
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={async () => {
                                  try {
                                    await api.sendNotification({
                                      channel: 'discord',
                                      title: `CI/CD Failure in ${run.name} (#${run.run_number})`,
                                      message: `Job "${job.name}" failed on branch ${run.head_branch}. AI Diagnostic generated.`,
                                      severity: 'critical',
                                      repo: repoName,
                                      details: {
                                        action: 'Check CI/CD monitor tab in DevSphere for automated fix patch.',
                                      },
                                    });
                                    alert('📢 CI/CD failure alert dispatched to Discord & Slack!');
                                  } catch (err) {
                                    alert(`Failed to send alert: ${err.message}`);
                                  }
                                }}
                              >
                                📢 Alert Team on Slack/Discord
                              </button>
                            </div>
                            <div
                              className="ai-response"
                              style={{ fontSize: 12 }}
                              dangerouslySetInnerHTML={{ __html: renderMarkdown(jobAnalysis.response) }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
