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

  // POST /api/repos/:repo/issues — Create issue (single repo param)
  router.post('/:repo/issues', async (req, res) => {
    try {
      const { title, body, labels } = req.body;
      const issue = await githubService.createIssue(null, req.params.repo, { title, body, labels });
      res.json({ issue, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/repos/:owner/:repo/issues — Create issue
  router.post('/:owner/:repo/issues', async (req, res) => {
    try {
      const { title, body, labels } = req.body;
      const issue = await githubService.createIssue(req.params.owner, req.params.repo, { title, body, labels });
      res.json({ issue, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/repos/:repo/export-patch — Export PR / Branch patch
  router.post('/:repo/export-patch', async (req, res) => {
    try {
      const { title, body, branchName, filename, patchContent } = req.body;
      const pullRequest = await githubService.createPullRequestWithPatch(
        null,
        req.params.repo,
        { title, body, branchName, filename, patchContent }
      );
      res.json({ pullRequest, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/repos/:repo/content — Get file content (query param ?path=...)
  router.get('/:repo/content', async (req, res) => {
    try {
      const { path: filePath } = req.query;
      if (!filePath) return res.status(400).json({ error: 'path query parameter is required' });
      const fileData = await githubService.getFileContent(null, req.params.repo, filePath);
      res.json({ ...fileData, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /api/repos/:owner/:repo/content — Get file content with owner
  router.get('/:owner/:repo/content', async (req, res) => {
    try {
      const { path: filePath } = req.query;
      if (!filePath) return res.status(400).json({ error: 'path query parameter is required' });
      const fileData = await githubService.getFileContent(req.params.owner, req.params.repo, filePath);
      res.json({ ...fileData, source: githubService.isLive ? 'github' : 'demo' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
