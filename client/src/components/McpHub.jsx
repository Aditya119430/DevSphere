import { useState, useEffect } from 'react';
import api from '../services/api.js';

export default function McpHub({ repoName }) {
  const [tools, setTools] = useState([]);
  const [configs, setConfigs] = useState(null);
  const [serverInfo, setServerInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('playground'); // 'playground' | 'configs' | 'rpc-console'

  // Playground state
  const [selectedTool, setSelectedTool] = useState(null);
  const [toolArgs, setToolArgs] = useState({});
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);

  // Copied state
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getMcpTools().catch(() => ({ tools: [], server: {} })),
      api.getMcpConfig().catch(() => null),
    ])
      .then(([toolsData, configData]) => {
        setTools(toolsData.tools || []);
        setServerInfo(toolsData.server || {});
        setConfigs(configData);
        if (toolsData.tools && toolsData.tools.length > 0) {
          selectTool(toolsData.tools[0]);
        }
      })
      .finally(() => setLoading(false));
  }, [repoName]);

  const selectTool = (tool) => {
    setSelectedTool(tool);
    setExecutionResult(null);

    // Initial default arguments based on tool schema
    const initialArgs = {};
    if (tool.inputSchema?.properties) {
      Object.keys(tool.inputSchema.properties).forEach(prop => {
        if (prop === 'repo') initialArgs.repo = repoName;
        else if (prop === 'query') initialArgs.query = tool.name === 'devsphere_search_code' ? 'Where is JWT token expiration configured?' : 'What changed in auth this week?';
        else if (prop === 'bugReport') initialArgs.bugReport = 'JsonWebTokenError: invalid signature at verify.js:75';
        else if (prop === 'channel') initialArgs.channel = 'discord';
        else if (prop === 'severity') initialArgs.severity = 'critical';
        else if (prop === 'title') initialArgs.title = 'Investigated Incident in Auth Module';
        else if (prop === 'message') initialArgs.message = 'Root cause identified. Patch ready in DevSphere.';
        else if (prop === 'body') initialArgs.body = 'Detailed reproduction steps and AI analysis.';
        else initialArgs[prop] = '';
      });
    }
    setToolArgs(initialArgs);
  };

  const handleExecuteTool = async () => {
    if (!selectedTool) return;
    setExecuting(true);
    setExecutionResult(null);
    const startTime = performance.now();

    const rpcPayload = {
      jsonrpc: '2.0',
      id: `call_${Date.now()}`,
      method: 'tools/call',
      params: {
        name: selectedTool.name,
        arguments: toolArgs,
      },
    };

    try {
      const response = await api.callMcpRpc(rpcPayload);
      const elapsed = Math.round(performance.now() - startTime);
      setExecutionResult({
        request: rpcPayload,
        response,
        elapsed,
        success: !response.error,
      });
    } catch (err) {
      setExecutionResult({
        request: rpcPayload,
        response: { error: { message: err.message } },
        elapsed: Math.round(performance.now() - startTime),
        success: false,
      });
    } finally {
      setExecuting(false);
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(typeof text === 'string' ? text : JSON.stringify(text, null, 2));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Initializing Model Context Protocol (MCP) Server...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">🔌 Model Context Protocol (MCP) Server</h1>
          <p className="page-subtitle">
            Expose repository intelligence, PR reviews, bug investigations, and alerts to AI agents (Claude Desktop, Cursor, Antigravity)
          </p>
        </div>
        <div className="tab-group" style={{ background: 'var(--bg-card)', padding: 4, borderRadius: 8, border: '1px solid var(--border-color)' }}>
          <button
            className={`btn btn-sm ${activeTab === 'playground' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('playground')}
          >
            🛠️ Tool Playground ({tools.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'configs' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('configs')}
          >
            ⚙️ Agent Configs
          </button>
        </div>
      </div>

      {/* Server Status Header Card */}
      <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(0,212,255,0.05))', border: '1px solid rgba(99,102,241,0.3)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div>
            <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>Server Name</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent-cyan)' }}>
              {serverInfo?.name || 'devsphere-mcp-server'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>Protocol Version</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
              {serverInfo?.protocolVersion || '2024-11-05'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>Active Transports</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
              <span className="badge badge-emerald">● stdio (CLI)</span>
              <span className="badge badge-cyan">● JSON-RPC 2.0 (HTTP)</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: 1 }}>Tools Registered</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent-violet)' }}>
              {tools.length} Tools Ready
            </div>
          </div>
        </div>
      </div>

      {activeTab === 'playground' ? (
        <div className="two-col" style={{ gridTemplateColumns: '1.1fr 1.4fr' }}>
          {/* Tool Catalog List */}
          <div className="card">
            <div className="card-header">
              <span className="card-title"><span className="card-title-icon">🧰</span> MCP Tool Catalog</span>
              <span className="badge badge-violet">{tools.length} Tools</span>
            </div>
            <div className="mcp-tool-list" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {tools.map((tool) => {
                const isSelected = selectedTool?.name === tool.name;
                return (
                  <div
                    key={tool.name}
                    className="mcp-tool-item"
                    onClick={() => selectTool(tool)}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      border: `1px solid ${isSelected ? 'var(--accent-cyan)' : 'var(--border-color)'}`,
                      background: isSelected ? 'rgba(0, 212, 255, 0.05)' : 'var(--bg-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <code className="text-mono" style={{ color: isSelected ? 'var(--accent-cyan)' : 'var(--text-primary)', fontWeight: 600 }}>
                        {tool.name}
                      </code>
                      <span className="badge badge-cyan" style={{ fontSize: 10 }}>Tool</span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                      {tool.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tool Tester & Response Console */}
          <div>
            {selectedTool ? (
              <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header">
                  <div>
                    <span className="card-title"><span className="card-title-icon">⚡</span> Execute: <code className="text-mono text-cyan">{selectedTool.name}</code></span>
                    <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 4 }}>
                      {selectedTool.description}
                    </div>
                  </div>
                </div>

                {/* Parameters Form */}
                <div style={{ marginBottom: 16 }}>
                  <div className="card-title" style={{ fontSize: 12, marginBottom: 10 }}>
                    Parameters (Input Schema)
                  </div>

                  {selectedTool.inputSchema?.properties && Object.keys(selectedTool.inputSchema.properties).length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {Object.entries(selectedTool.inputSchema.properties).map(([propName, propDef]) => (
                        <div key={propName}>
                          <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>
                            <strong>{propName}</strong> {selectedTool.inputSchema.required?.includes(propName) && <span style={{ color: 'var(--accent-rose)' }}>*</span>}
                            <span style={{ color: 'var(--text-tertiary)', marginLeft: 6 }}>({propDef.description || propDef.type})</span>
                          </label>
                          {propDef.enum ? (
                            <select
                              className="input-field"
                              value={toolArgs[propName] || ''}
                              onChange={(e) => setToolArgs({ ...toolArgs, [propName]: e.target.value })}
                            >
                              {propDef.enum.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : propDef.type === 'string' && (propName === 'bugReport' || propName === 'body' || propName === 'message') ? (
                            <textarea
                              className="input-field"
                              rows={3}
                              value={toolArgs[propName] || ''}
                              onChange={(e) => setToolArgs({ ...toolArgs, [propName]: e.target.value })}
                            />
                          ) : (
                            <input
                              type="text"
                              className="input-field"
                              value={toolArgs[propName] || ''}
                              onChange={(e) => setToolArgs({ ...toolArgs, [propName]: e.target.value })}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-muted">This tool accepts no required parameters.</div>
                  )}
                </div>

                <button
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={handleExecuteTool}
                  disabled={executing}
                >
                  {executing ? '◌ Executing JSON-RPC Request...' : '🚀 Execute Tool via MCP'}
                </button>
              </div>
            ) : null}

            {/* Execution Result */}
            {executionResult && (
              <div className="card">
                <div className="card-header">
                  <span className="card-title">
                    <span className="card-title-icon">{executionResult.success ? '✅' : '❌'}</span>
                    JSON-RPC 2.0 Response ({executionResult.elapsed}ms)
                  </span>
                  <span className={`badge ${executionResult.success ? 'badge-emerald' : 'badge-rose'}`}>
                    {executionResult.success ? 'Success 200 OK' : 'Error'}
                  </span>
                </div>

                <div className="webhook-payload" style={{ maxHeight: 350 }}>
                  {JSON.stringify(executionResult.response, null, 2)}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Agent Configs Tab */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <span className="card-title"><span className="card-title-icon">🤖</span> Claude Desktop Configuration</span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => copyToClipboard(configs?.claudeDesktop, 'claude')}
              >
                {copiedKey === 'claude' ? '✓ Copied!' : '📋 Copy JSON'}
              </button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Add this block to your <code>claude_desktop_config.json</code> (located at <code>%APPDATA%/Claude/claude_desktop_config.json</code> on Windows):
            </p>
            <div className="webhook-payload" style={{ maxHeight: 200 }}>
              {JSON.stringify(configs?.claudeDesktop, null, 2)}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title"><span className="card-title-icon">💻</span> Cursor IDE MCP Configuration</span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => copyToClipboard(configs?.cursor, 'cursor')}
              >
                {copiedKey === 'cursor' ? '✓ Copied!' : '📋 Copy JSON'}
              </button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Add this server under Cursor Settings ➔ Features ➔ MCP Servers:
            </p>
            <div className="webhook-payload" style={{ maxHeight: 200 }}>
              {JSON.stringify(configs?.cursor, null, 2)}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title"><span className="card-title-icon">🌌</span> Antigravity & Custom LLM Agent Config</span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => copyToClipboard(configs?.antigravity, 'antigravity')}
              >
                {copiedKey === 'antigravity' ? '✓ Copied!' : '📋 Copy JSON'}
              </button>
            </div>
            <div className="webhook-payload" style={{ maxHeight: 200 }}>
              {JSON.stringify(configs?.antigravity, null, 2)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
