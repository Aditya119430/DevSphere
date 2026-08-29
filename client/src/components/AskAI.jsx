import { useState } from 'react';
import api from '../services/api.js';

const PROMPT_PRESETS = [
  'What changed in authentication this week?',
  'Find potential memory leaks',
  'Explain the OAuth middleware flow',
  'Show security vulnerabilities fixed recently',
  'Summarize recent PR activity',
  'How does error handling work?',
];

function renderMarkdown(text) {
  if (!text) return '';
  // Simple markdown to HTML
  let html = text
    // Headers
    .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Code blocks
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    // Unordered lists
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^• (.+)$/gm, '<li>$1</li>')
    // Ordered lists
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr>')
    // Tables (basic)
    .replace(/\|(.+)\|/g, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      if (cells.every(c => c.trim().match(/^[-:]+$/))) return '';
      return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
    })
    // Paragraphs
    .replace(/\n\n/g, '</p><p>')
    // Line breaks
    .replace(/\n/g, '<br>');

  // Wrap consecutive <li> in <ul>
  html = html.replace(/((<li>.*?<\/li>(<br>)?)+)/g, '<ul>$1</ul>');
  // Wrap consecutive <tr> in <table>
  html = html.replace(/((<tr>.*?<\/tr>(<br>)?)+)/g, '<table>$1</table>');
  // Clean up
  html = html.replace(/<br><\/?(ul|table|pre|h[234]|hr)>/g, '</$1>');
  html = html.replace(/<(ul|table|pre|h[234]|hr)><br>/g, '<$1>');

  return html;
}

export default function AskAI({ repoName }) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleQuery = async (q) => {
    const question = q || query;
    if (!question.trim()) return;
    setLoading(true);
    setResponse(null);
    try {
      const data = await api.queryAI(question, repoName);
      setResponse(data);
    } catch (err) {
      setResponse({ response: `Error: ${err.message}`, source: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">✨ Ask AI</h1>
        <p className="page-subtitle">
          Natural language intelligence for <code className="text-mono text-cyan">{repoName}</code>
        </p>
      </div>

      <div className="prompt-chips">
        {PROMPT_PRESETS.map((preset, i) => (
          <button
            key={i}
            className="prompt-chip"
            onClick={() => { setQuery(preset); handleQuery(preset); }}
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="ai-input-container">
        <input
          className="ai-input"
          placeholder="Ask anything about your repository..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          className="ai-input-btn"
          onClick={() => handleQuery()}
          disabled={loading || !query.trim()}
        >
          {loading ? '◌' : '→'}
        </button>
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div className="typing-indicator" style={{ justifyContent: 'center' }}>
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
          <div className="text-sm text-muted" style={{ marginTop: 8 }}>
            Analyzing {repoName}...
          </div>
        </div>
      )}

      {response && !loading && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span className={`badge ${response.source === 'gemini' ? 'badge-emerald' : response.source === 'error' ? 'badge-rose' : 'badge-violet'}`}>
              {response.source === 'gemini' ? '● Gemini' : response.source === 'error' ? '✕ Error' : '◆ Demo AI'}
            </span>
          </div>
          <div
            className="ai-response"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(response.response) }}
          />
        </div>
      )}

      {!response && !loading && (
        <div className="empty-state">
          <div className="empty-state-icon">🤖</div>
          <div className="empty-state-title">Ready to analyze</div>
          <div className="empty-state-desc">
            Ask questions about your codebase, recent changes, architecture patterns, or potential issues.
          </div>
        </div>
      )}
    </div>
  );
}
