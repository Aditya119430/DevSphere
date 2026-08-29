import { Router } from 'express';

export default function prsRouter(githubService, aiService) {
  const router = Router();

  // GET /api/prs/:repo — List pull requests
  router.get('/:repo', async (req, res) => {
    try {
      const prs = await githubService.getPullRequests(req.params.repo, null);
      res.json({ pullRequests: prs, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/prs/:owner/:repo — List pull requests with owner
  router.get('/:owner/:repo', async (req, res) => {
    try {
      const prs = await githubService.getPullRequests(req.params.owner, req.params.repo);
      res.json({ pullRequests: prs, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/prs/:repo/:number/files — Get PR files
  router.get('/:repo/:number/files', async (req, res) => {
    try {
      const files = await githubService.getPullRequestFiles(
        req.params.repo, null, parseInt(req.params.number)
      );
      res.json({ files });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/prs/review — AI review a PR
  router.post('/review', async (req, res) => {
    try {
      const { prData } = req.body;
      const review = await aiService.reviewPR(prData);
      res.json({ review });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
