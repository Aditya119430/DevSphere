import { useState } from 'react';

export default function SettingsModal({ onSave, onClose, serviceStatus }) {
  const [githubToken, setGithubToken] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [discordWebhook, setDiscordWebhook] = useState('');
  const [slackWebhook, setSlackWebhook] = useState('');

  const handleSave = () => {
    const config = {};
    if (githubToken) config.githubToken = githubToken;
    if (geminiKey) config.geminiApiKey = geminiKey;
    if (discordWebhook) config.discordWebhook = discordWebhook;
    if (slackWebhook) config.slackWebhook = slackWebhook;
    onSave(config);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
        <div className="modal-title">⚙ Settings & Integrations</div>
        <div className="modal-subtitle">
          Configure API keys and webhook dispatch channels.
        </div>

        <div className="modal-field">
          <label className="modal-label">
            GitHub Personal Access Token
            <span className={`badge ${serviceStatus.github === 'demo' ? 'badge-amber' : 'badge-emerald'}`} style={{ marginLeft: 8 }}>
              {serviceStatus.github === 'demo' ? 'Demo' : 'Live'}
            </span>
          </label>
          <input
            className="input-field"
            type="password"
            placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
            value={githubToken}
            onChange={(e) => setGithubToken(e.target.value)}
          />
          <div className="text-xs text-muted mt-sm">
            Requires repo, read:org scopes. Leave empty for demo mode.
          </div>
        </div>

        <div className="modal-field">
          <label className="modal-label">
            Gemini API Key
            <span className={`badge ${serviceStatus.ai === 'demo' ? 'badge-amber' : 'badge-emerald'}`} style={{ marginLeft: 8 }}>
              {serviceStatus.ai === 'demo' ? 'Demo' : 'Live'}
            </span>
          </label>
          <input
            className="input-field"
            type="password"
            placeholder="AIzaSy..."
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
          />
          <div className="text-xs text-muted mt-sm">
            Get from Google AI Studio. Leave empty for demo responses.
          </div>
        </div>

        <div className="modal-field">
          <label className="modal-label">
            Discord Webhook URL
          </label>
          <input
            className="input-field"
            type="password"
            placeholder="https://discord.com/api/webhooks/..."
            value={discordWebhook}
            onChange={(e) => setDiscordWebhook(e.target.value)}
          />
        </div>

        <div className="modal-field">
          <label className="modal-label">
            Slack Incoming Webhook URL
          </label>
          <input
            className="input-field"
            type="password"
            placeholder="https://hooks.slack.com/services/..."
            value={slackWebhook}
            onChange={(e) => setSlackWebhook(e.target.value)}
          />
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save & Connect</button>
        </div>
      </div>
    </div>
  );
}
