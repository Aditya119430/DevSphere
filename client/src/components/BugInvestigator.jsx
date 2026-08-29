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

  const handleInvestigate = async () => {
    if (!bugReport.trim()) return;
    setLoading(true);
    setAnalysis(null);
    try {
      const data = await api.investigateBug(bugReport, repoName);
      setAnalysis(data);
    } catch (err) {
      setAnalysis({ response: `Error: ${err.message}`, source: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🐛 Bug Investigator</h1>
        <p className="page-subtitle">
          AI-powered root cause analysis for <code className="text-mono text-cyan">{repoName}</code>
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
          <div style={{ marginBottom: 10 }}>
            <span className={`badge ${analysis.source === 'gemini' ? 'badge-emerald' : 'badge-violet'}`}>
              {analysis.source === 'gemini' ? '● Gemini Analysis' : '◆ Demo Analysis'}
            </span>
          </div>
          <div
            className="ai-response"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis.response) }}
          />
        </div>
      )}
    </div>
  );
}
