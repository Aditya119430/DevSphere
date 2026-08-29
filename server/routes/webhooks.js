import { Router } from 'express';

export default function webhooksRouter(webhookService) {
  const router = Router();

  // GET /api/webhooks — Get all webhook events
  router.get('/', async (req, res) => {
    try {
      const { repo } = req.query;
      const events = webhookService.getEvents(repo);
      res.json({ events });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/webhooks/receive — Receive a webhook event
  router.post('/receive', async (req, res) => {
    try {
      const event = webhookService.addEvent(req.body);
      res.json({ event, received: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/webhooks/simulate — Simulate a GitHub webhook event
  router.post('/simulate', async (req, res) => {
    try {
      const { type, repo } = req.body;
      const event = webhookService.simulateEvent(type, repo || 'auth-service');
      res.json({ event, simulated: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
