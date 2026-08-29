import { useState } from 'react';
import api from '../services/api.js';

const CODE_PRESETS = [
  {
    label: 'Auth Service',
    value: `class AuthService {
  constructor(jwtService, userRepo, hashService) {
    this.jwt = jwtService;
    this.users = userRepo;
    this.hash = hashService;
  }

  async login(email, password) {
    const user = await this.users.findByEmail(email);
    if (!user) throw new Error('User not found');
    
    const valid = await this.hash.compare(password, user.passwordHash);
    if (!valid) throw new Error('Invalid credentials');
    
    const accessToken = this.jwt.sign({ sub: user.id, roles: user.roles }, '15m');
    const refreshToken = this.jwt.sign({ sub: user.id, type: 'refresh' }, '7d');
    
    await this.users.updateLastLogin(user.id);
    return { accessToken, refreshToken, user: { id: user.id, email: user.email } };
  }

  async register(email, password, name) {
    const existing = await this.users.findByEmail(email);
    if (existing) throw new Error('Email already registered');
    
    const passwordHash = await this.hash.hash(password, 12);
    const user = await this.users.create({ email, passwordHash, name, roles: ['user'] });
    return this.login(email, password);
  }
}`,
  },
  {
    label: 'Payment Processor',
    value: `async function processPayment(orderId, amount, currency, paymentMethod) {
  const order = await db.orders.findById(orderId);
  if (!order) throw new NotFoundError('Order not found');
  if (order.status === 'paid') throw new ConflictError('Order already paid');

  const charge = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency,
    payment_method: paymentMethod,
    confirm: true,
    metadata: { orderId },
  });

  await db.orders.update(orderId, { status: 'paid', chargeId: charge.id });
  await emailService.sendReceipt(order.customerEmail, { orderId, amount, currency });
  
  return { success: true, chargeId: charge.id };
}`,
  },
];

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

export default function TestDocGen({ repoName }) {
  const [code, setCode] = useState('');
  const [activeTab, setActiveTab] = useState('tests');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [framework, setFramework] = useState('jest');

  const handleGenerate = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      if (activeTab === 'tests') {
        const data = await api.generateTests(code, framework);
        setResult(data.tests || data.response);
      } else {
        const data = await api.generateDocs(code, 'markdown');
        setResult(data.docs || data.response);
      }
    } catch (err) {
      setResult(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🧪 Tests & Documentation</h1>
        <p className="page-subtitle">
          Auto-generate test suites and API docs for <code className="text-mono text-cyan">{repoName}</code>
        </p>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'tests' ? 'active' : ''}`} onClick={() => setActiveTab('tests')}>
          🧪 Test Generator
        </div>
        <div className={`tab ${activeTab === 'docs' ? 'active' : ''}`} onClick={() => setActiveTab('docs')}>
          📖 Documentation Generator
        </div>
      </div>

      <div className="prompt-chips" style={{ marginBottom: 12 }}>
        {CODE_PRESETS.map((preset, i) => (
          <button key={i} className="prompt-chip" onClick={() => setCode(preset.value)}>
            📋 {preset.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <span className="card-title">
            <span className="card-title-icon">{activeTab === 'tests' ? '🧪' : '📖'}</span>
            {activeTab === 'tests' ? 'Source Code' : 'Code to Document'}
          </span>
          {activeTab === 'tests' && (
            <select
              value={framework}
              onChange={(e) => setFramework(e.target.value)}
              style={{
                padding: '4px 10px', fontSize: 12, background: 'var(--bg-tertiary)',
                border: '1px solid var(--surface-border)', borderRadius: 6,
                color: 'var(--text-primary)', fontFamily: 'var(--font-mono)',
              }}
            >
              <option value="jest">Jest</option>
              <option value="vitest">Vitest</option>
              <option value="pytest">PyTest</option>
              <option value="go-test">Go Test</option>
            </select>
          )}
        </div>
        <textarea
          className="textarea-field"
          placeholder="Paste your code here..."
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={12}
          style={{ fontSize: 12 }}
        />
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-primary"
            onClick={handleGenerate}
            disabled={loading || !code.trim()}
          >
            {loading ? '◌ Generating...' : activeTab === 'tests' ? '🧪 Generate Tests' : '📖 Generate Docs'}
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
            Generating {activeTab === 'tests' ? 'test suite' : 'documentation'}...
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-icon">{activeTab === 'tests' ? '✅' : '📄'}</span>
              {activeTab === 'tests' ? 'Generated Tests' : 'Generated Documentation'}
            </span>
          </div>
          {activeTab === 'tests' ? (
            <pre style={{
              background: 'var(--bg-primary)', border: '1px solid var(--surface-border)',
              borderRadius: 8, padding: 16, fontSize: 12, lineHeight: 1.6,
              fontFamily: 'var(--font-mono)', color: 'var(--text-primary)',
              overflowX: 'auto', maxHeight: 500,
            }}>
              {result}
            </pre>
          ) : (
            <div
              className="ai-response"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(result) }}
            />
          )}
        </div>
      )}
    </div>
  );
}
