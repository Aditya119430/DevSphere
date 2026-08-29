import { useState } from 'react';

export default function SettingsModal({ onSave, onClose, serviceStatus }) {
  const [githubToken, setGithubToken] = useState('');
  const [geminiKey, setGeminiKey] = useState('');

  const handleSave = () => {
    const config = {};
    if (githubToken) config.githubToken = githubToken;
    if (geminiKey) config.geminiApiKey = geminiKey;
    onSave(config);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">⚙ Settings</div>
        <div className="modal-subtitle">
          Configure API keys to switch from demo mode to live data.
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

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save & Connect</button>
        </div>
      </div>
    </div>
  );
}
