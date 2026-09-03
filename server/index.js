import express from 'express';
import cors from 'cors';
import config from './config.js';
import GitHubService from './services/githubService.js';
import AIService from './services/aiService.js';
import WebhookService from './services/webhookService.js';
import reposRouter from './routes/repos.js';
import commitsRouter from './routes/commits.js';
import prsRouter from './routes/prs.js';
import aiRouter from './routes/ai.js';
import cicdRouter from './routes/cicd.js';
import webhooksRouter from './routes/webhooks.js';
import integrationsRouter from './routes/integrations.js';
import mcpRouter from './routes/mcp.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.join(__dirname, '../client/dist');

const app = express();

// Middleware
app.use(cors({ origin: config.cors.origin }));
app.use(express.json({ limit: '10mb' }));

// Services
let githubService = new GitHubService(config.github.token);
let aiService = new AIService(config.gemini.apiKey);
const webhookService = new WebhookService();

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      github: githubService.isLive ? 'live' : 'demo',
      ai: aiService.isLive ? 'live' : 'demo',
    },
  });
});

// API configuration endpoint
app.post('/api/config', (req, res) => {
  const { githubToken, geminiApiKey, discordWebhook, slackWebhook, alertEmail } = req.body;
  if (githubToken !== undefined) {
    githubService.updateToken(githubToken);
  }
  if (geminiApiKey !== undefined) {
    aiService.updateApiKey(geminiApiKey);
  }
  if (discordWebhook !== undefined) config.integrations.discordWebhook = discordWebhook.trim();
  if (slackWebhook !== undefined) config.integrations.slackWebhook = slackWebhook.trim();
  if (alertEmail !== undefined) config.integrations.alertEmail = alertEmail.trim();

  res.json({
    github: githubService.isLive ? 'live' : 'demo',
    ai: aiService.isLive ? 'live' : 'demo',
    discord: !!config.integrations.discordWebhook ? 'live' : 'demo',
    slack: !!config.integrations.slackWebhook ? 'live' : 'demo',
  });
});

// Routes
app.use('/api/repos', reposRouter(githubService));
app.use('/api/commits', commitsRouter(githubService));
app.use('/api/prs', prsRouter(githubService, aiService));
app.use('/api/ai', aiRouter(aiService, githubService));
app.use('/api/cicd', cicdRouter(githubService, aiService));
app.use('/api/webhooks', webhooksRouter(webhookService));
app.use('/api/integrations', integrationsRouter());
app.use('/api/mcp', mcpRouter(githubService, aiService));

// Static frontend serving in production
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Start server
const PORT = config.port;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════╗
║           ◆ DevSphere API Server ◆               ║
╠══════════════════════════════════════════════════╣
║  Port:     ${String(PORT).padEnd(37)}║
║  GitHub:   ${(githubService.isLive ? '● Live API' : '○ Demo Mode').padEnd(37)}║
║  AI:       ${(aiService.isLive ? '● Gemini Live' : '○ Demo Mode').padEnd(37)}║
╚══════════════════════════════════════════════════╝
    `);
  });
}

export default app;
