import { useState, useEffect, useRef } from 'react';
import api from '../services/api.js';

const SEARCH_MODES = [
  { id: 'semantic', label: 'Semantic AI', icon: '✨', desc: 'Natural language conceptual search' },
  { id: 'exact', label: 'Exact / Regex', icon: '⚡', desc: 'Direct string or pattern matching' },
  { id: 'symbol', label: 'Symbols', icon: '🧩', desc: 'Functions, classes, and exported constants' },
];

const FILTER_TAGS = [
  { id: '', label: 'All Files' },
  { id: 'services', label: 'Services' },
  { id: 'controllers', label: 'Controllers' },
  { id: 'middleware', label: 'Middleware' },
  { id: 'models', label: 'Models' },
  { id: 'routes', label: 'Routes' },
  { id: 'config', label: 'Config' },
];

const SUGGESTIONS_BY_REPO = {
  'auth-service': [
    { text: 'Where is JWT token validation and expiration handled?', mode: 'semantic' },
    { text: 'Find TOTP MFA enrollment and verification logic', mode: 'semantic' },
    { text: 'refreshAccessToken MongoDB atomic rotation', mode: 'exact' },
    { text: 'authRateLimiter sliding window middleware', mode: 'exact' },
    { text: 'connectDB mongoose connection pool', mode: 'symbol' },
  ],
  'payment-gateway': [
    { text: 'Show Stripe webhook signature verification', mode: 'semantic' },
    { text: 'createPaymentIntent with 3D Secure options', mode: 'exact' },
    { text: 'handleStripeEvent payment succeeded callback', mode: 'symbol' },
    { text: 'Payment mongoose model schema', mode: 'symbol' },
  ],
  'ecommerce-api': [
    { text: 'Where is Redis distributed lock implemented?', mode: 'semantic' },
    { text: 'reserveStock Redlock acquisition', mode: 'exact' },
    { text: 'Product mongoose schema definition', mode: 'symbol' },
  ],
};

export default function CodeSearch({ repoName, onNavigateView }) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('semantic');
  const [filterTag, setFilterTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [error, setError] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [searchHistory, setSearchHistory] = useState([
    'JWT expiration',
    'TOTP QR code',
    'Stripe webhook signature',
  ]);

  const inputRef = useRef(null);

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSearch = async (overrideQuery = null, overrideMode = null) => {
    const q = (overrideQuery !== null ? overrideQuery : query).trim();
    const m = overrideMode !== null ? overrideMode : mode;
    if (!q) return;

    setLoading(true);
    setError(null);

    // Track search history
    if (!searchHistory.includes(q)) {
      setSearchHistory(prev => [q, ...prev.slice(0, 4)]);
    }

    try {
      const data = await api.searchCode(q, repoName, m, filterTag);
      setSearchResults(data);
    } catch (err) {
      console.error('Search error:', err);
      setError(err.message || 'Failed to search codebase');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleQuickSuggestion = (item) => {
    setQuery(item.text);
    setMode(item.mode);
    handleSearch(item.text, item.mode);
  };

  const copyToClipboard = (snippet, index) => {
    navigator.clipboard.writeText(snippet);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const suggestions = SUGGESTIONS_BY_REPO[repoName] || SUGGESTIONS_BY_REPO['auth-service'];

  return (
    <div className="code-search-view">
      {/* ─── Hero Header ─── */}
      <div className="search-hero">
        <div className="search-hero-badge">
          <span className="badge-glow-dot" />
          <span>Repository Code Intelligence</span>
        </div>
        <h1 className="search-hero-title">
          Search Code in <span className="gradient-text">{repoName}</span>
        </h1>
        <p className="search-hero-subtitle">
          Query codebase logic using natural language, locate function implementations, or scan regex patterns across repository files.
        </p>
      </div>

      {/* ─── Search Command Input Bar ─── */}
      <div className="search-input-card">
        <div className="search-input-row">
          <span className="search-icon-prefix">🔎</span>
          <input
            ref={inputRef}
            type="text"
            className="search-main-input"
            placeholder={
              mode === 'semantic'
                ? 'Ask anything (e.g. "Where is token expiration configured?" or "How are webhooks verified?")...'
                : 'Enter symbol, function, or regex pattern (e.g. "generateAccessToken", "redlock")...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {query && (
            <button
              className="search-clear-btn"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              title="Clear query"
            >
              ✕
            </button>
          )}
          <button
            className="search-submit-btn"
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
          >
            {loading ? (
              <>
                <span className="spinner-small" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <span>Search</span>
                <span className="search-shortcut-hint">↵</span>
              </>
            )}
          </button>
        </div>

        {/* ─── Mode Selector & Filters ─── */}
        <div className="search-controls-row">
          <div className="search-modes-group">
            {SEARCH_MODES.map((sm) => (
              <button
                key={sm.id}
                className={`search-mode-tab ${mode === sm.id ? 'active' : ''}`}
                onClick={() => setMode(sm.id)}
                title={sm.desc}
              >
                <span>{sm.icon}</span>
                <span>{sm.label}</span>
              </button>
            ))}
          </div>

          <div className="search-filter-divider" />

          <div className="search-filter-pills">
            {FILTER_TAGS.map((tag) => (
              <button
                key={tag.id}
                className={`filter-pill ${filterTag === tag.id ? 'active' : ''}`}
                onClick={() => setFilterTag(tag.id)}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Quick Suggested Queries ─── */}
      {!searchResults && !loading && (
        <div className="search-suggestions-container">
          <div className="suggestions-header">
            <span>💡 Suggested Searches for {repoName}:</span>
          </div>
          <div className="suggestions-chips-grid">
            {suggestions.map((item, idx) => (
              <button
                key={idx}
                className="suggestion-chip"
                onClick={() => handleQuickSuggestion(item)}
              >
                <span className="chip-icon">
                  {item.mode === 'semantic' ? '✨' : item.mode === 'symbol' ? '🧩' : '⚡'}
                </span>
                <span className="chip-text">{item.text}</span>
              </button>
            ))}
          </div>

          {searchHistory.length > 0 && (
            <div className="recent-searches-row">
              <span className="recent-label">Recent:</span>
              {searchHistory.map((item, idx) => (
                <button
                  key={idx}
                  className="recent-chip"
                  onClick={() => {
                    setQuery(item);
                    handleSearch(item, mode);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Loading Skeleton ─── */}
      {loading && (
        <div className="search-loading-state">
          <div className="search-scanner-bar" />
          <div className="loading-card-skeleton" />
          <div className="loading-card-skeleton" />
        </div>
      )}

      {/* ─── Error Message ─── */}
      {error && (
        <div className="search-error-banner">
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* ─── Search Results Section ─── */}
      {searchResults && !loading && (
        <div className="search-results-wrapper">
          {/* Summary Bar */}
          <div className="results-summary-bar">
            <div className="summary-left">
              <span className="summary-count">
                {searchResults.results?.length || 0} result{searchResults.results?.length === 1 ? '' : 's'}
              </span>
              <span className="summary-query-badge">
                query: <strong>"{searchResults.query}"</strong>
              </span>
              <span className="summary-mode-badge">
                mode: <strong>{searchResults.mode}</strong>
              </span>
            </div>
            <div className="summary-right">
              <span className="summary-engine-badge">
                Engine: {searchResults.source === 'gemini' ? 'Google Gemini 2.0' : 'Semantic Analyzer'}
              </span>
            </div>
          </div>

          {searchResults.summary && (
            <div className="results-ai-overview">
              <span className="overview-icon">🤖</span>
              <span className="overview-text">{searchResults.summary}</span>
            </div>
          )}

          {/* Results List */}
          {searchResults.results && searchResults.results.length > 0 ? (
            <div className="search-cards-list">
              {searchResults.results.map((result, idx) => {
                const relevanceScore = result.relevance || 90;
                const scoreTier =
                  relevanceScore >= 90 ? 'score-high' : relevanceScore >= 75 ? 'score-mid' : 'score-low';

                return (
                  <div key={idx} className="search-result-card">
                    {/* Card Header */}
                    <div className="card-header">
                      <div className="file-info-group">
                        <span className="file-icon">📄</span>
                        <span className="file-path">{result.file}</span>
                        <span className="file-lang-pill">{result.language || 'JavaScript'}</span>
                        {result.keySymbols && result.keySymbols.length > 0 && (
                          <span className="file-symbol-pill">
                            {result.keySymbols.join(', ')}
                          </span>
                        )}
                      </div>

                      <div className="card-meta-group">
                        <span className={`relevance-badge ${scoreTier}`}>
                          {relevanceScore}% Match
                        </span>
                        <span className="line-range-badge">
                          Lines {result.lineStart}-{result.lineEnd}
                        </span>
                      </div>
                    </div>

                    {/* AI Explanation */}
                    {result.explanation && (
                      <div className="result-ai-explanation">
                        <span className="explanation-icon">✨</span>
                        <span className="explanation-text">{result.explanation}</span>
                      </div>
                    )}

                    {/* Code Snippet Viewer */}
                    <div className="code-viewer-container">
                      <pre className="code-viewer-pre">
                        <code>
                          {result.snippet.split('\n').map((line, lineIdx) => {
                            const currentLineNum = result.lineStart + lineIdx;
                            const isMatchedLine =
                              result.matchedLine && currentLineNum === result.matchedLine;

                            return (
                              <div
                                key={lineIdx}
                                className={`code-line-row ${isMatchedLine ? 'highlighted-line' : ''}`}
                              >
                                <span className="line-number">{currentLineNum}</span>
                                <span className="line-code">{line}</span>
                              </div>
                            );
                          })}
                        </code>
                      </pre>
                    </div>

                    {/* Action Bar */}
                    <div className="card-actions-bar">
                      <button
                        className="action-btn copy-btn"
                        onClick={() => copyToClipboard(result.snippet, idx)}
                      >
                        {copiedIndex === idx ? '✓ Copied!' : '📋 Copy Snippet'}
                      </button>

                      <div className="actions-right">
                        <button
                          className="action-btn-ghost"
                          onClick={() => {
                            navigator.clipboard.writeText(result.file);
                            alert(`File path copied: ${result.file}`);
                          }}
                        >
                          Copy Path
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="search-empty-results">
              <div className="empty-icon">🔍</div>
              <h3>No matching code locations found</h3>
              <p>
                Try switching to <strong>Semantic AI</strong> mode to search by concept rather than exact keywords, or clear filter tags.
              </p>
              <button
                className="action-btn"
                onClick={() => {
                  setMode('semantic');
                  setFilterTag('');
                  handleSearch(query, 'semantic');
                }}
              >
                Retry with Semantic AI
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
