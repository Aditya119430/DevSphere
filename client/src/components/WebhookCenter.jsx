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
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.getWebhooks()
      .then(data => setEvents(data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [repoName]);

  const handleSimulate = async (type) => {
    try {
      const data = await api.simulateWebhook(type, repoName);
      if (data.event) {
        setEvents(prev => [data.event, ...prev]);
      }
    } catch (err) {
      console.error('Simulation failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading webhook events...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">⚡ Webhook Center</h1>
        <p className="page-subtitle">
          Live GitHub event stream & payload simulator for <code className="text-mono text-cyan">{repoName}</code>
        </p>
      </div>

      {/* Simulate Buttons */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <span className="card-title"><span className="card-title-icon">🔄</span> Simulate Event</span>
        </div>
        <div className="webhook-simulate-bar">
          <button className="btn btn-secondary" onClick={() => handleSimulate('push')}>
            📤 push
          </button>
          <button className="btn btn-secondary" onClick={() => handleSimulate('pull_request')}>
            🔀 pull_request
          </button>
          <button className="btn btn-secondary" onClick={() => handleSimulate('workflow_run')}>
            🚀 workflow_run
          </button>
          <button className="btn btn-secondary" onClick={() => handleSimulate('issues')}>
            📋 issues
          </button>
        </div>
      </div>

      <div className={selectedEvent ? 'two-col' : ''}>
        {/* Event Stream */}
        <div className="card">
          <div className="card-header">
            <span className="card-title"><span className="card-title-icon">📡</span> Event Stream</span>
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
            {events.length === 0 && (
              <div className="empty-state" style={{ padding: 30 }}>
                <div className="empty-state-icon">📡</div>
                <div className="empty-state-title">No events yet</div>
                <div className="empty-state-desc">Simulate events or connect a webhook to see activity.</div>
              </div>
            )}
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
              <span className="card-title-icon">📦</span> Payload
            </div>
            <div className="webhook-payload">
              {JSON.stringify(selectedEvent.payload, null, 2)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
