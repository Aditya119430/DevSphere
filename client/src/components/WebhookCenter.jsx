import { useState, useEffect } from 'react';
import api from '../services/api.js';

function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = (now - date) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const EVENT_DETAILS = {
  push: (p) => p.payload?.commits?.[0]?.message || p.payload?.head_commit?.message || 'Push event',
  pull_request: (p) => `${p.payload?.action}: ${p.payload?.pull_request?.title || `PR #${p.payload?.number}`}`,
  workflow_run: (p) => `${p.payload?.workflow_run?.name}: ${p.payload?.workflow_run?.conclusion || 'running'}`,
  issues: (p) => `${p.payload?.action}: ${p.payload?.issue?.title || `Issue #${p.payload?.issue?.number}`}`,
};

export default function WebhookCenter({ repoName }) {
  const [tab, setTab] = useState('alerts'); // 'alerts' or 'webhooks'
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Integrations state
  const [integrationStatus, setIntegrationStatus] = useState(null);
  const [dispatchLogs, setDispatchLogs] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [discordUrl, setDiscordUrl] = useState('');
  const [slackUrl, setSlackUrl] = useState('');
  const [alertEmail, setAlertEmail] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedMsg, setConfigSavedMsg] = useState('');

  // Custom alert composer state
  const [composer, setComposer] = useState({
    channel: 'discord',
    title: 'High Severity Security Finding: Potential Token Leak',
    severity: 'critical',
    message: 'DevSphere detected exposed secret patterns in src/config.js on commit #8f12a4c.',
    repo: repoName,
  });
  const [dispatching, setDispatching] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [webhookData, statusData, logsData] = await Promise.all([
        api.getWebhooks(repoName).catch(() => ({ events: [] })),
        api.getIntegrationStatus().catch(() => null),
        api.getIntegrationLogs().catch(() => ({ logs: [] })),
      ]);
      setEvents(webhookData.events || []);
      if (statusData) {
        setIntegrationStatus(statusData);
        if (statusData.config?.discordWebhookMasked) setDiscordUrl(statusData.config.discordWebhookMasked);
        if (statusData.config?.slackWebhookMasked) setSlackUrl(statusData.config.slackWebhookMasked);
        if (statusData.config?.alertEmail) setAlertEmail(statusData.config.alertEmail);
      }
      setDispatchLogs(logsData.logs || []);
    } catch (err) {
      console.error('Failed to load webhook center data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    setComposer(prev => ({ ...prev, repo: repoName }));
  }, [repoName]);

  const showToast = (msg, type = 'success') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleSimulate = async (type) => {
    try {
      const data = await api.simulateWebhook(type, repoName);
      if (data.event) {
        setEvents(prev => [data.event, ...prev]);
        showToast(`Simulated ${type} event generated!`);
      }
    } catch (err) {
      console.error('Simulation failed:', err);
    }
  };

  const handleSaveConfig = async () => {
    setSavingConfig(true);
    try {
      const res = await api.updateIntegrationConfig({
        discordWebhook: discordUrl.includes('...') ? undefined : discordUrl,
        slackWebhook: slackUrl.includes('...') ? undefined : slackUrl,
        alertEmail,
      });
      if (res.success) {
        setConfigSavedMsg('Webhook channels updated successfully!');
        setTimeout(() => setConfigSavedMsg(''), 3000);
        const statusData = await api.getIntegrationStatus();
        setIntegrationStatus(statusData);
      }
    } catch (err) {
      console.error('Failed to save integration config:', err);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSendTest = async (channel) => {
    setDispatching(true);
    try {
      const testPayload = {
        channel,
        title: channel === 'discord'
          ? '🔔 Discord Integration Connected'
          : channel === 'slack'
          ? '⚡ Slack Notification Channel Verified'
          : '📧 Email Alert Subscription Active',
        message: `This is a verified test dispatch from DevSphere Autonomous Developer Workspace for repository [${repoName}].`,
        severity: channel === 'discord' ? 'critical' : 'info',
        repo: repoName,
        details: {
          author: 'DevSphere Bot',
          action: 'Webhook endpoints verified and listening for automated PR and CI/CD triggers.',
        },
      };
      const res = await api.sendNotification(testPayload);
      if (res.notification) {
        setDispatchLogs(prev => [res.notification, ...prev]);
        setSelectedLog(res.notification);
        showToast(`Dispatched test alert to ${channel.toUpperCase()}! ${res.notification.isLive ? '(Live HTTP 200)' : '(Simulated Delivery)'}`);
      }
    } catch (err) {
      showToast(`Dispatch failed: ${err.message}`, 'error');
    } finally {
      setDispatching(false);
    }
  };

  const handleDispatchComposer = async () => {
    if (!composer.title || !composer.message) return;
    setDispatching(true);
    try {
      const res = await api.sendNotification({
        channel: composer.channel,
        title: composer.title,
        message: composer.message,
        severity: composer.severity,
        repo: composer.repo || repoName,
        details: {
          author: 'Security AI Agent',
          action: 'Immediate developer review requested in DevSphere Command Center.',
        },
      });
      if (res.notification) {
        setDispatchLogs(prev => [res.notification, ...prev]);
        setSelectedLog(res.notification);
        showToast(`🚀 Alert successfully dispatched to ${composer.channel.toUpperCase()}!`);
      }
    } catch (err) {
      showToast(`Failed to dispatch alert: ${err.message}`, 'error');
    } finally {
      setDispatching(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading Webhook & Alert Hub...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Toast Notification */}
      {toastMsg && (
        <div className={`toast-notification ${toastMsg.type === 'error' ? 'toast-error' : 'toast-success'}`}>
          <span>{toastMsg.type === 'error' ? '❌' : '✅'}</span>
          <span>{toastMsg.msg}</span>
        </div>
      )}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">⚡ Webhook & Alert Hub</h1>
          <p className="page-subtitle">
            Autonomous multi-channel notification engine (Discord, Slack, Email) & GitHub Event Simulator for <code className="text-mono text-cyan">{repoName}</code>
          </p>
        </div>
        <div className="tab-group" style={{ background: 'var(--bg-card)', padding: 4, borderRadius: 8, border: '1px solid var(--border-color)' }}>
          <button
            className={`btn btn-sm ${tab === 'alerts' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('alerts')}
          >
            🔔 Alert Dispatcher ({dispatchLogs.length})
          </button>
          <button
            className={`btn btn-sm ${tab === 'webhooks' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('webhooks')}
          >
            📡 Inbound Events ({events.length})
          </button>
        </div>
      </div>

      {tab === 'alerts' ? (
        <div>
          {/* Channel Overview & Quick Test Cards */}
          <div className="integration-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 20 }}>
            {/* Discord Card */}
            <div className="card integration-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="integration-icon-wrapper discord">👾</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Discord Webhook</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rich embeds & Incident cards</div>
                  </div>
                </div>
                <span className={`badge ${integrationStatus?.config?.discordConfigured ? 'badge-emerald' : 'badge-amber'}`}>
                  {integrationStatus?.config?.discordConfigured ? '● Live' : '○ Simulated'}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Color-coded embeds with code snippets, severity tags, and direct PR diff links.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => handleSendTest('discord')}
                  disabled={dispatching}
                >
                  🚀 Test Discord Embed
                </button>
              </div>
            </div>

            {/* Slack Card */}
            <div className="card integration-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="integration-icon-wrapper slack">💬</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Slack Incoming Webhook</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Block Kit interactive cards</div>
                  </div>
                </div>
                <span className={`badge ${integrationStatus?.config?.slackConfigured ? 'badge-emerald' : 'badge-amber'}`}>
                  {integrationStatus?.config?.slackConfigured ? '● Live' : '○ Simulated'}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Block Kit formatting with header badges, author info, and instant triage buttons.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => handleSendTest('slack')}
                  disabled={dispatching}
                >
                  ⚡ Test Slack Block
                </button>
              </div>
            </div>

            {/* Email Card */}
            <div className="card integration-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="integration-icon-wrapper email">📧</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Email Alert Gateway</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Incident digests & Reports</div>
                  </div>
                </div>
                <span className="badge badge-cyan">● Ready</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Structured HTML email digests sent on high-severity security issues and failed pipelines.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => handleSendTest('email')}
                  disabled={dispatching}
                >
                  ✉️ Test Email Alert
                </button>
              </div>
            </div>
          </div>

          {/* Webhook URL Configuration Bar */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <span className="card-title"><span className="card-title-icon">⚙️</span> Live Webhook Endpoints</span>
              {configSavedMsg && <span className="badge badge-emerald">{configSavedMsg}</span>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12, marginBottom: 12 }}>
              <div>
                <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>Discord Webhook URL</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="https://discord.com/api/webhooks/..."
                  value={discordUrl}
                  onChange={(e) => setDiscordUrl(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>Slack Webhook URL</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="https://hooks.slack.com/services/..."
                  value={slackUrl}
                  onChange={(e) => setSlackUrl(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>Incident Alert Email</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="team-alerts@company.com"
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSaveConfig}
                disabled={savingConfig}
              >
                {savingConfig ? 'Saving...' : '💾 Save Webhook Endpoints'}
              </button>
            </div>
          </div>

          <div className="two-col" style={{ gridTemplateColumns: selectedLog ? '1.2fr 1fr' : '1fr' }}>
            {/* Left: Broadcast Alert Composer + Dispatch History */}
            <div>
              {/* Broadcast Alert Composer */}
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-header">
                  <span className="card-title"><span className="card-title-icon">📣</span> Broadcast Custom Alert</span>
                  <span className="badge badge-violet">Live Dispatcher</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>Target Channel</label>
                    <select
                      className="input-field"
                      value={composer.channel}
                      onChange={(e) => setComposer({ ...composer, channel: e.target.value })}
                    >
                      <option value="discord">👾 Discord (Rich Embed)</option>
                      <option value="slack">💬 Slack (Block Kit)</option>
                      <option value="email">📧 Email Digest</option>
                      <option value="all">🌐 All Channels (Broadcast)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>Severity Level</label>
                    <select
                      className="input-field"
                      value={composer.severity}
                      onChange={(e) => setComposer({ ...composer, severity: e.target.value })}
                    >
                      <option value="critical">🚨 Critical (Red)</option>
                      <option value="warning">⚠️ Warning (Amber)</option>
                      <option value="info">ℹ️ Info (Cyan)</option>
                      <option value="success">✅ Success (Emerald)</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>Alert Title</label>
                  <input
                    type="text"
                    className="input-field"
                    value={composer.title}
                    onChange={(e) => setComposer({ ...composer, title: e.target.value })}
                    placeholder="Alert subject or summary..."
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label className="text-xs text-muted" style={{ display: 'block', marginBottom: 4 }}>Alert Message / Description</label>
                  <textarea
                    className="input-field"
                    rows={3}
                    value={composer.message}
                    onChange={(e) => setComposer({ ...composer, message: e.target.value })}
                    placeholder="Details, stack trace snippet, or resolution instructions..."
                  />
                </div>

                <button
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={handleDispatchComposer}
                  disabled={dispatching || !composer.title}
                >
                  {dispatching ? '🚀 Dispatching Alert...' : '🚀 Dispatch Formatted Alert'}
                </button>
              </div>

              {/* Real-Time Dispatch Log */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title"><span className="card-title-icon">📜</span> Dispatch History</span>
                  <span className="badge badge-cyan">{dispatchLogs.length} logged</span>
                </div>
                <div className="webhook-stream">
                  {dispatchLogs.map((log) => (
                    <div
                      key={log.id}
                      className="webhook-event"
                      onClick={() => setSelectedLog(log)}
                      style={{
                        borderColor: selectedLog?.id === log.id ? 'var(--accent-cyan)' : undefined,
                        cursor: 'pointer',
                      }}
                    >
                      <span className={`webhook-event-type ${log.channel}`}>
                        {log.channel === 'discord' ? '👾 discord' : log.channel === 'slack' ? '💬 slack' : '📧 email'}
                      </span>
                      <span className="webhook-event-repo">{log.repo}</span>
                      <span className="webhook-event-detail">
                        <span className={`badge badge-${log.severity === 'critical' ? 'red' : log.severity === 'warning' ? 'amber' : 'emerald'}`} style={{ marginRight: 6, fontSize: 10 }}>
                          {log.severity}
                        </span>
                        {log.title}
                      </span>
                      <span className="webhook-event-time">{timeAgo(log.timestamp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Selected Log Inspector & Embed Preview */}
            {selectedLog && (
              <div className="card">
                <div className="card-header">
                  <span className="card-title"><span className="card-title-icon">🔎</span> Alert Payload & Preview</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelectedLog(null)}>✕</button>
                </div>

                {/* Simulated Visual Embed Preview */}
                <div className="discord-embed-preview" style={{
                  borderLeft: `4px solid ${selectedLog.severity === 'critical' ? '#ef4444' : selectedLog.severity === 'warning' ? '#f59e0b' : '#00d4ff'}`,
                  background: 'rgba(0, 0, 0, 0.4)',
                  padding: 14,
                  borderRadius: 6,
                  marginBottom: 16,
                }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                    PREVIEW: {selectedLog.channel.toUpperCase()} CARD
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', marginBottom: 6 }}>
                    {selectedLog.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                    {selectedLog.message}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11, background: 'rgba(255,255,255,0.03)', padding: 8, borderRadius: 4 }}>
                    <div><strong>Repository:</strong> <code className="text-mono text-cyan">{selectedLog.repo}</code></div>
                    <div><strong>Severity:</strong> <span className="text-mono">{selectedLog.severity.toUpperCase()}</span></div>
                    <div><strong>Status:</strong> <span className="badge badge-emerald">200 Delivered</span></div>
                    <div><strong>Delivery Mode:</strong> {selectedLog.isLive ? 'Live Webhook' : 'Simulated'}</div>
                  </div>
                </div>

                <div className="card-title" style={{ fontSize: 12, marginBottom: 6 }}>
                  <span className="card-title-icon">📦</span> Raw JSON Payload Sent
                </div>
                <div className="webhook-payload" style={{ maxHeight: 350 }}>
                  {JSON.stringify(selectedLog.payload || selectedLog, null, 2)}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Inbound Webhooks Tab */
        <div>
          {/* Simulate Inbound Webhooks */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <span className="card-title"><span className="card-title-icon">🔄</span> Simulate Inbound GitHub Event</span>
            </div>
            <div className="webhook-simulate-bar">
              <button className="btn btn-secondary" onClick={() => handleSimulate('push')}>
                📤 push event
              </button>
              <button className="btn btn-secondary" onClick={() => handleSimulate('pull_request')}>
                🔀 pull_request event
              </button>
              <button className="btn btn-secondary" onClick={() => handleSimulate('workflow_run')}>
                🚀 workflow_run event
              </button>
              <button className="btn btn-secondary" onClick={() => handleSimulate('issues')}>
                📋 issues event
              </button>
            </div>
          </div>

          <div className={selectedEvent ? 'two-col' : ''}>
            {/* Event Stream */}
            <div className="card">
              <div className="card-header">
                <span className="card-title"><span className="card-title-icon">📡</span> Inbound GitHub Event Stream</span>
                <span className="badge badge-cyan">{events.length} events</span>
              </div>
              <div className="webhook-stream">
                {events.map((event, i) => {
                  const getDetail = EVENT_DETAILS[event.type] || (() => 'Event received');
                  return (
                    <div
                      key={event.id || i}
                      className="webhook-event"
                      onClick={() => setSelectedEvent(event)}
                      style={{
                        borderColor: selectedEvent?.id === event.id ? 'var(--accent-cyan)' : undefined,
                      }}
                    >
                      <span className={`webhook-event-type ${event.type}`}>
                        {event.type}
                      </span>
                      <span className="webhook-event-repo">{event.repo}</span>
                      <span className="webhook-event-detail">{getDetail(event)}</span>
                      <span className="webhook-event-time">{timeAgo(event.timestamp)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Event Detail / Payload Inspector */}
            {selectedEvent && (
              <div className="card">
                <div className="card-header">
                  <span className="card-title"><span className="card-title-icon">🔎</span> Event Inspector</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelectedEvent(null)}>✕</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, marginBottom: 12 }}>
                  <div><strong>ID:</strong> <code className="text-mono text-cyan">{selectedEvent.id}</code></div>
                  <div><strong>Type:</strong> <span className={`badge badge-${selectedEvent.type === 'push' ? 'emerald' : selectedEvent.type === 'pull_request' ? 'violet' : 'blue'}`}>{selectedEvent.type}</span></div>
                  <div><strong>Repository:</strong> {selectedEvent.repo}</div>
                  <div><strong>Sender:</strong> {selectedEvent.sender}</div>
                  <div><strong>Timestamp:</strong> {new Date(selectedEvent.timestamp).toLocaleString()}</div>
                  {selectedEvent.action && <div><strong>Action:</strong> {selectedEvent.action}</div>}
                </div>
                <div className="card-title" style={{ fontSize: 12, marginBottom: 6 }}>
                  <span className="card-title-icon">📦</span> Inbound Payload
                </div>
                <div className="webhook-payload">
                  {JSON.stringify(selectedEvent.payload, null, 2)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
