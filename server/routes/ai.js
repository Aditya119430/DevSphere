import { Router } from 'express';

export default function aiRouter(aiService, githubService) {
  const router = Router();

  // POST /api/ai/query — Natural language repo query
  router.post('/query', async (req, res) => {
    try {
      const { query, repo } = req.body;
      const context = { repo };
      const result = await aiService.queryRepo(query, context);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/ai/analyze-commits — Analyze commits
  router.post('/analyze-commits', async (req, res) => {
    try {
      const { commits, query } = req.body;
      const result = await aiService.analyzeCommits(commits, query);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/ai/investigate-bug — Bug investigation
  router.post('/investigate-bug', async (req, res) => {
    try {
      const { bugReport, repo } = req.body;
      const context = { repo };
      const result = await aiService.investigateBug(bugReport, context);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/ai/generate-tests — Generate tests
  router.post('/generate-tests', async (req, res) => {
    try {
      const { code, framework } = req.body;
      const result = await aiService.generateTests(code, framework);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/ai/generate-docs — Generate documentation
  router.post('/generate-docs', async (req, res) => {
    try {
      const { code, format } = req.body;
      const result = await aiService.generateDocs(code, format);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/ai/analyze-build — Analyze CI/CD build failure
  router.post('/analyze-build', async (req, res) => {
    try {
      const { logs, context } = req.body;
      const result = await aiService.analyzeBuildFailure(logs, context);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/ai/search-code — Natural language & semantic code search
  router.post('/search-code', async (req, res) => {
    try {
      const { query, repo, mode = 'semantic', fileType = '' } = req.body;
      if (!query || !query.trim()) {
        return res.status(400).json({ error: 'Search query is required' });
      }

      // Step 1: Search candidate files via githubService (or demo repository fixtures)
      const { matches, total, source } = await githubService.searchCode(null, repo, { query, mode, fileType });

      // Step 2: If semantic mode, enrich with Gemini AI analysis
      if (mode === 'semantic' && matches.length > 0) {
        const aiResponse = await aiService.searchCodeSemantic(query, repo, matches, { mode });
        return res.json({
          query,
          repo,
          mode,
          fileType,
          total: aiResponse.results.length,
          summary: aiResponse.summary,
          results: aiResponse.results,
          source: aiResponse.source || source,
        });
      }

      // Exact or symbol match response
      res.json({
        query,
        repo,
        mode,
        fileType,
        total,
        summary: `Found ${matches.length} matching occurrences in ${repo}`,
        results: matches.map(m => ({
          ...m,
          explanation: `Matched query terms in ${m.file}`,
        })),
        source,
      });
    } catch (err) {
      console.error('Code search error:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
