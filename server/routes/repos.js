import { Router } from 'express';

export default function reposRouter(githubService) {
  const router = Router();

  // GET /api/repos — List all repositories
  router.get('/', async (req, res) => {
    try {
      const repos = await githubService.getRepos();
      res.json({ repos, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/repos/:owner/:repo — Get repo details
  router.get('/:owner/:repo', async (req, res) => {
    try {
      const details = await githubService.getRepoDetails(req.params.owner, req.params.repo);
      res.json({ repo: details, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/repos/:owner/:repo/tree — Get file tree
  router.get('/:owner/:repo/tree', async (req, res) => {
    try {
      const tree = await githubService.getFileTree(req.params.owner, req.params.repo);
      res.json({ tree, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
