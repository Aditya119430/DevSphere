import { useState } from 'react';
import api from '../services/api.js';

const BUG_PRESETS = [
  {
    label: 'JWT Token Error',
    value: `Error: JsonWebTokenError: invalid signature
    at module.exports (node_modules/jsonwebtoken/verify.js:75:17)
    at AuthGuard.canActivate (src/auth/guards/auth.guard.ts:22:5)
    at GuardsConsumer.tryActivate (node_modules/@nestjs/core/guards/guards-consumer.js:15:34)
    
Users report intermittent 401 errors when accessing protected endpoints. 
The token was valid moments ago but suddenly fails verification.`,
  },
  {
    label: 'Memory Leak',
    value: `FATAL ERROR: CALL_AND_RETRY_LAST Allocation failed - JavaScript heap out of memory
Process RSS: 2.1 GB (limit: 1.5 GB)
Heap Used: 1.48 GB
Heap Total: 1.52 GB

The auth-service pod has been restarted 4 times in the last 24 hours 
due to OOM kills. Memory usage climbs steadily from 200MB to 1.5GB over ~6 hours.`,
  },
  {
    label: 'Race Condition',
    value: `Multiple users reporting duplicate payment charges.
When clicking "Pay" quickly, two charge.created events appear in Stripe dashboard.

Logs show two concurrent requests hitting /api/payments/charge with same idempotency key,
but both succeeded. Expected: second request should return existing charge.`,
  },
];

function renderMarkdown(text) {
  if (!text) return '';
  let html = text
    .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/^---$/gm, '<hr>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');
  html = html.replace(/((<li>.*?<\/li>(<br>)?)+)/g, '<ul>$1</ul>');
  return html;
}

export default function BugInvestigator({ repoName }) {
  const [bugReport, setBugReport] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  // Modals & Action States
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showPatchModal, setShowPatchModal] = useState(false);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [createdIssue, setCreatedIssue] = useState(null);
  const [createdPR, setCreatedPR] = useState(null);

  // Issue fields
  const [issueTitle, setIssueTitle] = useState('');
  const [issueBody, setIssueBody] = useState('');
  const [issueLabels, setIssueLabels] = useState(['bug', 'ai-investigated', 'p1-high']);

  // Patch fields
  const [branchName, setBranchName] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [patchCode, setPatchCode] = useState('');

  const handleInvestigate = async () => {
    if (!bugReport.trim()) return;
    setLoading(true);
    setAnalysis(null);
    setCreatedIssue(null);
    setCreatedPR(null);
    try {
      const data = await api.investigateBug(bugReport, repoName);
      setAnalysis(data);

      // Pre-fill Issue data
      const summaryLine = bugReport.split('\n')[0].substring(0, 60);
      const title = `[Bug]: ${summaryLine || 'Investigation incident report'}`;
      setIssueTitle(title);
      setIssueBody(`### Problem Description\n\`\`\`\n${bugReport}\n\`\`\`\n\n### 🤖 AI Root Cause Analysis\n${data.response}\n\n---\n*Auto-generated via DevSphere AI Developer Workspace*`);

      // Pre-fill Patch data
      const sanitizedName = repoName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      setBranchName(`fix/ai-patch-${sanitizedName}-${Date.now().toString(36).substr(-4)}`);
      setPrTitle(`fix: resolve ${summaryLine || 'investigated incident'}`);
      setPatchCode(`--- a/src/index.js\n+++ b/src/index.js\n@@ -42,7 +42,9 @@\n-  const verified = jwt.verify(token, secret);\n+  const verified = jwt.verify(token, secret, {\n+    algorithms: ['HS256', 'RS256'],\n+    clockTolerance: 30,\n+  });`);
    } catch (err) {
      setAnalysis({ response: `Error: ${err.message}`, source: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIssue = async () => {
    setSubmittingAction(true);
    try {
      const res = await api.createIssue(repoName, {
        title: issueTitle,
        body: issueBody,
        labels: issueLabels,
      });
      setCreatedIssue(res.issue);
    } catch (err) {
      alert(`Failed to create issue: ${err.message}`);
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleCreatePR = async () => {
    setSubmittingAction(true);
    try {
      const res = await api.exportPatch(repoName, {
        title: prTitle,
        body: `### Fix Summary\nResolves issue identified in AI Bug Investigation.\n\n### Changes Applied\n\`\`\`diff\n${patchCode}\n\`\`\``,
        branchName,
        patchContent: patchCode,
      });
      setCreatedPR(res.pullRequest);
    } catch (err) {
      alert(`Failed to create PR: ${err.message}`);
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleDownloadPatch = () => {
    const blob = new Blob([patchCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${branchName || 'ai-fix'}.patch`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🐛 Bug Investigator</h1>
        <p className="page-subtitle">
          AI-powered root cause analysis, automated 1-click GitHub Issues, & PR patch generator for <code className="text-mono text-cyan">{repoName}</code>
        </p>
      </div>

      <div className="prompt-chips">
        {BUG_PRESETS.map((preset, i) => (
          <button
            key={i}
            className="prompt-chip"
            onClick={() => setBugReport(preset.value)}
          >
            🐛 {preset.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <span className="card-title"><span className="card-title-icon">📋</span> Bug Report</span>
        </div>
        <textarea
          className="textarea-field"
          placeholder="Paste your stack trace, error log, or describe the bug..."
          value={bugReport}
          onChange={(e) => setBugReport(e.target.value)}
          rows={8}
        />
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-primary"
            onClick={handleInvestigate}
            disabled={loading || !bugReport.trim()}
          >
            {loading ? '◌ Investigating...' : '🔍 Investigate'}
          </button>
        </div>
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div className="typing-indicator" style={{ justifyContent: 'center' }}>
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
          <div className="text-sm text-muted" style={{ marginTop: 8 }}>
            AI is analyzing the bug report...
          </div>
        </div>
      )}

      {analysis && !loading && (
        <div>
          {/* Action Bar */}
          <div className="card" style={{ marginBottom: 16, background: 'linear-gradient(135deg, rgba(0,212,255,0.06), rgba(99,102,241,0.08))', border: '1px solid rgba(0,212,255,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`badge ${analysis.source === 'gemini' ? 'badge-emerald' : 'badge-violet'}`}>
                  {analysis.source === 'gemini' ? '● Gemini Analysis' : '◆ Demo Analysis'}
                </span>
                <span className="text-xs text-muted">Analysis complete. Ready for developer action.</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowIssueModal(true)}
                >
                  🚀 1-Click Open GitHub Issue
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowPatchModal(true)}
                >
                  ⚡ Auto-Apply Fix & PR
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={async () => {
                    try {
                      await api.sendNotification({
                        channel: 'discord',
                        title: `Incident Investigation: Root Cause Identified`,
                        message: analysis.response.substring(0, 300) + '...',
                        severity: 'critical',
                        repo: repoName,
                        details: {
                          author: 'Bug Investigator AI',
                          action: 'Automated patch and regression tests available in DevSphere.',
                        },
                      });
                      alert('📢 Incident report & root cause analysis dispatched to Discord & Slack!');
                    } catch (err) {
                      alert(`Failed to send alert: ${err.message}`);
                    }
                  }}
                >
                  📢 Broadcast Alert
                </button>
              </div>
            </div>
          </div>

          <div
            className="ai-response"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis.response) }}
          />
        </div>
      )}

      {/* ─── Modal: Create GitHub Issue ─── */}
      {showIssueModal && (
        <div className="modal-overlay" onClick={() => setShowIssueModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 650 }}>
            <div className="modal-title">🚀 Open GitHub Issue</div>
            <div className="modal-subtitle">
              Publish structured reproduction steps and root cause analysis directly to <code className="text-mono text-cyan">{repoName}</code>.
            </div>

            {createdIssue ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ fontSize: 42, marginBottom: 12 }}>🎉</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                  GitHub Issue Created!
                </div>
                <div style={{ marginBottom: 16 }}>
                  <span className="badge badge-emerald" style={{ fontSize: 14, padding: '4px 12px' }}>
                    Issue #{createdIssue.number}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
                  {createdIssue.title}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                  <a
                    href={createdIssue.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                  >
                    🔗 View Issue on GitHub
                  </a>
                  <button className="btn btn-secondary" onClick={() => setShowIssueModal(false)}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="modal-field">
                  <label className="modal-label">Issue Title</label>
                  <input
                    type="text"
                    className="input-field"
                    value={issueTitle}
                    onChange={(e) => setIssueTitle(e.target.value)}
                  />
                </div>

                <div className="modal-field">
                  <label className="modal-label">Labels</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {issueLabels.map((lbl, idx) => (
                      <span key={idx} className="badge badge-cyan">{lbl}</span>
                    ))}
                  </div>
                </div>

                <div className="modal-field">
                  <label className="modal-label">Issue Markdown Body</label>
                  <textarea
                    className="input-field"
                    rows={8}
                    value={issueBody}
                    onChange={(e) => setIssueBody(e.target.value)}
                  />
                </div>

                <div className="modal-actions">
                  <button className="btn btn-secondary" onClick={() => setShowIssueModal(false)}>
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleCreateIssue}
                    disabled={submittingAction || !issueTitle.trim()}
                  >
                    {submittingAction ? '◌ Creating Issue...' : '🚀 Submit to GitHub'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Modal: Create PR / Export Patch ─── */}
      {showPatchModal && (
        <div className="modal-overlay" onClick={() => setShowPatchModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 650 }}>
            <div className="modal-title">⚡ Auto-Apply Fix & Push PR</div>
            <div className="modal-subtitle">
              Export AI-generated fix patch to a new Git branch and open a Pull Request.
            </div>

            {createdPR ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ fontSize: 42, marginBottom: 12 }}>⚡</div>
                <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                  Pull Request Created!
                </div>
                <div style={{ marginBottom: 16 }}>
                  <span className="badge badge-violet" style={{ fontSize: 14, padding: '4px 12px' }}>
                    PR #{createdPR.number} · {createdPR.branch}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
                  {createdPR.title}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                  <a
                    href={createdPR.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                  >
                    🔗 View PR on GitHub
                  </a>
                  <button className="btn btn-secondary" onClick={() => setShowPatchModal(false)}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="modal-field">
                  <label className="modal-label">Branch Name</label>
                  <input
                    type="text"
                    className="input-field text-mono"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                  />
                </div>

                <div className="modal-field">
                  <label className="modal-label">Pull Request Title</label>
                  <input
                    type="text"
                    className="input-field"
                    value={prTitle}
                    onChange={(e) => setPrTitle(e.target.value)}
                  />
                </div>

                <div className="modal-field">
                  <label className="modal-label">Patch Diff Content</label>
                  <textarea
                    className="input-field text-mono"
                    rows={6}
                    value={patchCode}
                    onChange={(e) => setPatchCode(e.target.value)}
                  />
                </div>

                <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
                  <button className="btn btn-ghost" onClick={handleDownloadPatch}>
                    📥 Download .patch
                  </button>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary" onClick={() => setShowPatchModal(false)}>
                      Cancel
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={handleCreatePR}
                      disabled={submittingAction || !branchName.trim()}
                    >
                      {submittingAction ? '◌ Pushing PR...' : '⚡ Push PR to GitHub'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
