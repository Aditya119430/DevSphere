import { DEMO_WEBHOOK_EVENTS } from './mockData.js';

class WebhookService {
  constructor() {
    this.events = [...DEMO_WEBHOOK_EVENTS];
    this.listeners = new Set();
  }

  getEvents(repo) {
    if (repo) {
      return this.events.filter(e => e.repo === repo);
    }
    return this.events;
  }

  addEvent(event) {
    const newEvent = {
      id: `evt_${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...event,
    };
    this.events.unshift(newEvent);
    // Notify listeners
    this.listeners.forEach(cb => cb(newEvent));
    return newEvent;
  }

  simulateEvent(type, repo) {
    const templates = {
      push: {
        type: 'push',
        repo,
        sender: 'sarah-chen',
        payload: {
          ref: `refs/heads/feature/new-feature`,
          commits: [{ id: `sim_${Date.now().toString(36)}`, message: 'feat: simulated push event', author: 'sarah-chen' }],
          head_commit: { id: `sim_${Date.now().toString(36)}`, message: 'feat: simulated push event' },
        },
      },
      pull_request: {
        type: 'pull_request',
        action: 'opened',
        repo,
        sender: 'alex-kumar',
        payload: {
          action: 'opened',
          number: Math.floor(Math.random() * 200) + 100,
          pull_request: { title: 'feat: simulated pull request', state: 'open' },
        },
      },
      workflow_run: {
        type: 'workflow_run',
        action: 'completed',
        repo,
        sender: 'github-actions',
        payload: {
          action: 'completed',
          workflow_run: {
            name: 'CI Pipeline',
            conclusion: Math.random() > 0.5 ? 'success' : 'failure',
            head_branch: 'main',
          },
        },
      },
      issues: {
        type: 'issues',
        action: 'opened',
        repo,
        sender: 'emma-wilson',
        payload: {
          action: 'opened',
          issue: {
            number: Math.floor(Math.random() * 300) + 200,
            title: 'Simulated issue: performance regression detected',
            labels: ['bug', 'performance'],
          },
        },
      },
    };

    const template = templates[type] || templates.push;
    return this.addEvent(template);
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}

export default WebhookService;
