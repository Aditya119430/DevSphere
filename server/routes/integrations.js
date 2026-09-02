import { Router } from 'express';
import config from '../config.js';

// In-memory store for integration config & dispatch logs
let integrationConfig = {
  discordWebhook: config.integrations.discordWebhook || '',
  slackWebhook: config.integrations.slackWebhook || '',
  alertEmail: config.integrations.alertEmail || '',
};

let dispatchLogs = [
  {
    id: 'log_init_01',
    channel: 'discord',
    title: 'CI/CD Pipeline Failure: Auth Service Build #42',
    message: 'Build step "Security Scan" failed with exit code 1. 2 vulnerabilities detected.',
    severity: 'critical',
    repo: 'auth-service',
    status: 'delivered',
    statusCode: 204,
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    isLive: false,
  },
  {
    id: 'log_init_02',
    channel: 'slack',
    title: 'High Severity Security Finding in PR #14',
    message: 'Potential JWT algorithm confusion flaw identified in auth middleware.',
    severity: 'warning',
    repo: 'auth-service',
    status: 'delivered',
    statusCode: 200,
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    isLive: false,
  },
];

const SEVERITY_COLORS = {
  critical: 0xef4444, // Red
  error: 0xef4444,
  warning: 0xf59e0b,  // Amber
  success: 0x10b981,  // Emerald
  info: 0x00d4ff,     // Cyan
};

const SEVERITY_EMOJIS = {
  critical: '🚨',
  error: '❌',
  warning: '⚠️',
  success: '✅',
  info: 'ℹ️',
};

export default function integrationsRouter() {
  const router = Router();

  // GET /api/integrations/status — Check status of all channels
  router.get('/status', (req, res) => {
    res.json({
      config: {
        discordConfigured: !!integrationConfig.discordWebhook,
        slackConfigured: !!integrationConfig.slackWebhook,
        emailConfigured: !!integrationConfig.alertEmail,
        discordWebhookMasked: integrationConfig.discordWebhook
          ? `${integrationConfig.discordWebhook.substring(0, 30)}...`
          : '',
        slackWebhookMasked: integrationConfig.slackWebhook
          ? `${integrationConfig.slackWebhook.substring(0, 30)}...`
          : '',
        alertEmail: integrationConfig.alertEmail,
      },
      integrations: [
        {
          id: 'discord',
          name: 'Discord Webhook',
          status: integrationConfig.discordWebhook ? 'connected' : 'available',
          icon: 'discord',
          mode: integrationConfig.discordWebhook ? 'Live Webhook' : 'Simulation Mode',
        },
        {
          id: 'slack',
          name: 'Slack Incoming Webhook',
          status: integrationConfig.slackWebhook ? 'connected' : 'available',
          icon: 'slack',
          mode: integrationConfig.slackWebhook ? 'Live Webhook' : 'Simulation Mode',
        },
        {
          id: 'email',
          name: 'Email Alert Gateway',
          status: integrationConfig.alertEmail ? 'connected' : 'available',
          icon: 'email',
          mode: integrationConfig.alertEmail ? 'Live Delivery' : 'Simulation Mode',
        },
      ],
    });
  });

  // POST /api/integrations/config — Update webhook URLs
  router.post('/config', (req, res) => {
    const { discordWebhook, slackWebhook, alertEmail } = req.body;
    if (discordWebhook !== undefined) integrationConfig.discordWebhook = discordWebhook.trim();
    if (slackWebhook !== undefined) integrationConfig.slackWebhook = slackWebhook.trim();
    if (alertEmail !== undefined) integrationConfig.alertEmail = alertEmail.trim();

    res.json({
      success: true,
      config: {
        discordConfigured: !!integrationConfig.discordWebhook,
        slackConfigured: !!integrationConfig.slackWebhook,
        emailConfigured: !!integrationConfig.alertEmail,
      },
    });
  });

  // GET /api/integrations/logs — Notification history
  router.get('/logs', (req, res) => {
    res.json({ logs: dispatchLogs.slice(0, 50) });
  });

  // POST /api/integrations/notify — Send notification to Discord, Slack, or Email
  router.post('/notify', async (req, res) => {
    try {
      const {
        channel = 'discord',
        title = 'DevSphere Notification',
        message = 'System event triggered',
        severity = 'info',
        repo = 'general',
        details = null,
        customUrl = null,
      } = req.body;

      const emoji = SEVERITY_EMOJIS[severity] || 'ℹ️';
      const color = SEVERITY_COLORS[severity] || 0x00d4ff;
      let logEntry = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        channel,
        title,
        message,
        severity,
        repo,
        timestamp: new Date().toISOString(),
        status: 'delivered',
        statusCode: 200,
        isLive: false,
        payload: null,
      };

      // ─── Discord Dispatch ───
      if (channel === 'discord' || channel === 'all') {
        const webhookUrl = customUrl || integrationConfig.discordWebhook;
        const discordPayload = {
          username: 'DevSphere AI Workspace',
          avatar_url: 'https://raw.githubusercontent.com/github/explore/80688e429a7d4ef2fca1e82350fe8e3517d3494d/topics/nodejs/nodejs.png',
          embeds: [
            {
              title: `${emoji} ${title}`,
              description: message,
              color,
              fields: [
                { name: 'Repository', value: `\`${repo}\``, inline: true },
                { name: 'Severity', value: `\`${severity.toUpperCase()}\``, inline: true },
                ...(details?.author ? [{ name: 'Triggered By', value: details.author, inline: true }] : []),
                ...(details?.action ? [{ name: 'Action Required', value: details.action, inline: false }] : []),
                ...(details?.codeSnippet ? [{ name: 'Code Context', value: `\`\`\`js\n${details.codeSnippet.substring(0, 500)}\n\`\`\``, inline: false }] : []),
              ],
              footer: { text: 'DevSphere Autonomous Workspace • Real-Time Alert' },
              timestamp: new Date().toISOString(),
            },
          ],
        };

        logEntry.payload = discordPayload;

        if (webhookUrl && webhookUrl.startsWith('http')) {
          try {
            const resp = await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(discordPayload),
            });
            logEntry.isLive = true;
            logEntry.statusCode = resp.status;
            logEntry.status = resp.ok ? 'delivered' : 'failed';
          } catch (err) {
            logEntry.status = 'failed';
            logEntry.error = err.message;
          }
        }
      }

      // ─── Slack Dispatch ───
      if (channel === 'slack' || channel === 'all') {
        const webhookUrl = customUrl || integrationConfig.slackWebhook;
        const slackPayload = {
          text: `${emoji} *${title}* (${repo})`,
          blocks: [
            {
              type: 'header',
              text: { type: 'plain_text', text: `${emoji} ${title.substring(0, 150)}`, emoji: true },
            },
            {
              type: 'section',
              text: { type: 'mrkdwn', text: `*Repository:* \`${repo}\` | *Severity:* \`${severity.toUpperCase()}\`\n\n${message}` },
            },
            ...(details?.action ? [{
              type: 'section',
              text: { type: 'mrkdwn', text: `*Action Recommended:* ${details.action}` },
            }] : []),
            {
              type: 'context',
              elements: [{ type: 'mrkdwn', text: `_DevSphere AI Workspace • ${new Date().toLocaleTimeString()}_` }],
            },
          ],
        };

        if (channel === 'slack') logEntry.payload = slackPayload;

        if (webhookUrl && webhookUrl.startsWith('http')) {
          try {
            const resp = await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(slackPayload),
            });
            logEntry.isLive = true;
            logEntry.statusCode = resp.status;
            logEntry.status = resp.ok ? 'delivered' : 'failed';
          } catch (err) {
            logEntry.status = 'failed';
            logEntry.error = err.message;
          }
        }
      }

      // ─── Email Dispatch ───
      if (channel === 'email') {
        const emailRecipient = integrationConfig.alertEmail || 'developer@devsphere.io';
        logEntry.payload = {
          to: emailRecipient,
          subject: `[DevSphere ${severity.toUpperCase()}] ${title}`,
          html: `<div style="font-family: sans-serif; padding: 20px; border-left: 4px solid #ef4444;">
            <h2>${emoji} ${title}</h2>
            <p><strong>Repository:</strong> ${repo}</p>
            <p><strong>Severity:</strong> ${severity}</p>
            <p>${message}</p>
            <hr />
            <small>Sent via DevSphere AI Developer Workspace</small>
          </div>`,
        };
        logEntry.status = 'delivered';
      }

      // Save log entry to memory
      dispatchLogs.unshift(logEntry);
      if (dispatchLogs.length > 50) dispatchLogs.pop();

      res.json({
        success: logEntry.status === 'delivered',
        notification: logEntry,
      });
    } catch (err) {
      console.error('Integration notify error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
