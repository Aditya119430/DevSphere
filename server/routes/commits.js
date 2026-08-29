import { Router } from 'express';

export default function commitsRouter(githubService) {
  const router = Router();

  // GET /api/commits/:repo — Get commits for a repository
  router.get('/:repo', async (req, res) => {
    try {
      const { since, until, sha, path: filePath } = req.query;
      const commits = await githubService.getCommits(
        req.params.repo, null,
        { since, until, sha, path: filePath }
      );
      res.json({ commits, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/commits/:owner/:repo — Get commits with owner
  router.get('/:owner/:repo', async (req, res) => {
    try {
      const { since, until, sha, path: filePath } = req.query;
      const commits = await githubService.getCommits(
        req.params.owner, req.params.repo,
        { since, until, sha, path: filePath }
      );
      res.json({ commits, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
