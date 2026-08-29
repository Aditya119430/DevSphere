import { Router } from 'express';

export default function cicdRouter(githubService, aiService) {
  const router = Router();

  // GET /api/cicd/:repo — Get CI/CD workflow runs
  router.get('/:repo', async (req, res) => {
    try {
      const runs = await githubService.getWorkflowRuns(req.params.repo, null);
      res.json({ runs, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/cicd/analyze — Analyze build failure
  router.post('/analyze', async (req, res) => {
    try {
      const { logs, context } = req.body;
      const analysis = await aiService.analyzeBuildFailure(logs, context);
      res.json(analysis);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
