// MCP Tool Definitions & Execution Dispatcher

export const MCP_TOOLS = [
  {
    name: 'devsphere_list_repos',
    description: 'List all GitHub / workspace repositories monitored by DevSphere with health scores and statistics.',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'devsphere_inspect_repo',
    description: 'Inspect detailed metadata, language breakdown, branch lists, and contributors for a specific repository.',
    inputSchema: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'Name of the repository (e.g. auth-service, payment-gateway)' },
        owner: { type: 'string', description: 'Optional owner/organization of the repository' },
      },
      required: ['repo'],
    },
  },
  {
    name: 'devsphere_get_commits',
    description: 'Retrieve commit timeline and changed file diff statistics for a repository.',
    inputSchema: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'Repository name' },
        limit: { type: 'number', description: 'Maximum number of commits to return (default 10)' },
      },
      required: ['repo'],
    },
  },
  {
    name: 'devsphere_query_ai',
    description: 'Ask AI questions about repository code, recent changes, security posture, or architectural decisions.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Natural language query (e.g. "What changed in auth this week?")' },
        repo: { type: 'string', description: 'Target repository name' },
      },
      required: ['query', 'repo'],
    },
  },
  {
    name: 'devsphere_review_pr',
    description: 'Run autonomous AI code review on a pull request with severity scoring across Security, Performance, and Maintainability.',
    inputSchema: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'Repository name' },
        prNumber: { type: 'number', description: 'Pull request number' },
      },
      required: ['repo'],
    },
  },
  {
    name: 'devsphere_investigate_bug',
    description: 'Perform AI root cause analysis on a bug report, error log, or stack trace and generate a fix patch.',
    inputSchema: {
      type: 'object',
      properties: {
        bugReport: { type: 'string', description: 'Error log, stack trace, or incident description' },
        repo: { type: 'string', description: 'Target repository name' },
      },
      required: ['bugReport', 'repo'],
    },
  },
  {
    name: 'devsphere_diagnose_cicd',
    description: 'Diagnose a failed CI/CD workflow run or build log with automated failure root cause detection.',
    inputSchema: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'Repository name' },
        runId: { type: 'string', description: 'Workflow run identifier' },
      },
      required: ['repo'],
    },
  },
  {
    name: 'devsphere_dispatch_alert',
    description: 'Send a formatted multi-channel alert to Discord, Slack, or Email via DevSphere webhook hub.',
    inputSchema: {
      type: 'object',
      properties: {
        channel: { type: 'string', enum: ['discord', 'slack', 'email', 'all'], description: 'Target notification channel' },
        title: { type: 'string', description: 'Alert title/summary' },
        message: { type: 'string', description: 'Alert body text' },
        severity: { type: 'string', enum: ['critical', 'warning', 'info', 'success'], description: 'Severity level' },
        repo: { type: 'string', description: 'Associated repository' },
      },
      required: ['channel', 'title', 'message'],
    },
  },
  {
    name: 'devsphere_create_issue',
    description: 'Create a structured GitHub issue with labels and markdown description.',
    inputSchema: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'Target repository' },
        title: { type: 'string', description: 'Issue title' },
        body: { type: 'string', description: 'Issue markdown body' },
        labels: { type: 'array', items: { type: 'string' }, description: 'Issue label tags' },
      },
      required: ['repo', 'title', 'body'],
    },
  },
  {
    name: 'devsphere_search_code',
    description: 'Search repository code using natural language or keywords/regex, returning relevant files, code snippets, line numbers, and semantic explanations.',
    inputSchema: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'Target repository name' },
        query: { type: 'string', description: 'Natural language search query or symbol name' },
        mode: { type: 'string', enum: ['semantic', 'exact', 'symbol'], description: 'Search mode (default: semantic)' },
        fileType: { type: 'string', description: 'Filter by file type or extension (e.g. .js, middleware, controller)' },
      },
      required: ['repo', 'query'],
    },
  },
];

export async function executeMcpTool(name, args = {}, { githubService, aiService }) {
  const repoName = args.repo || 'auth-service';

  switch (name) {
    case 'devsphere_list_repos': {
      const repos = await githubService.getRepos();
      return {
        count: repos.length,
        repositories: repos.map(r => ({
          name: r.name,
          description: r.description,
          language: r.language,
          healthScore: r.health?.score || 92,
          openIssues: r.open_issues_count,
        })),
      };
    }

    case 'devsphere_inspect_repo': {
      const repo = await githubService.getRepoDetails(args.owner || null, repoName);
      const tree = await githubService.getFileTree(args.owner || null, repoName);
      return {
        repo: {
          name: repo.name,
          description: repo.description,
          language: repo.language,
          languages: repo.languages,
          branches: repo.branches,
          contributors: repo.contributors,
          fileCount: tree.length,
        },
      };
    }

    case 'devsphere_get_commits': {
      const commits = await githubService.getCommits(repoName);
      const limit = args.limit || 10;
      return {
        repo: repoName,
        commits: commits.slice(0, limit).map(c => ({
          sha: c.sha,
          message: c.message,
          author: c.author?.name,
          date: c.date,
          filesChanged: c.files?.length || 0,
        })),
      };
    }

    case 'devsphere_query_ai': {
      const commits = await githubService.getCommits(repoName);
      const result = await aiService.analyzeCommits(commits, args.query);
      return {
        query: args.query,
        repo: repoName,
        response: result.response,
        source: result.source,
      };
    }

    case 'devsphere_review_pr': {
      const prs = await githubService.getPullRequests(repoName);
      const targetPR = args.prNumber ? prs.find(p => p.number === args.prNumber) : prs[0];
      if (!targetPR) throw new Error(`No PR found for repo ${repoName}`);
      const review = await aiService.reviewPR(targetPR);
      return {
        pr: { number: targetPR.number, title: targetPR.title, author: targetPR.author?.name },
        review: review.review,
      };
    }

    case 'devsphere_investigate_bug': {
      const result = await aiService.investigateBug(args.bugReport, repoName);
      return {
        repo: repoName,
        investigation: result.response,
        source: result.source,
      };
    }

    case 'devsphere_diagnose_cicd': {
      const cicd = await githubService.getWorkflowRuns(null, repoName);
      const failedRun = cicd.find(r => r.conclusion === 'failure') || cicd[0];
      const failedJob = (failedRun?.jobs || []).find(j => j.conclusion === 'failure') || failedRun?.jobs?.[0];
      const diagnosis = await aiService.analyzeBuild(
        failedJob?.logs || 'Build failed at Security Scan with exit code 1.',
        `Workflow ${failedRun?.name}, Job: ${failedJob?.name}`
      );
      return {
        run: { id: failedRun?.id, name: failedRun?.name, conclusion: failedRun?.conclusion },
        diagnosis: diagnosis.response,
      };
    }

    case 'devsphere_dispatch_alert': {
      const resp = await fetch('http://localhost:5000/api/integrations/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: args.channel || 'discord',
          title: args.title,
          message: args.message,
          severity: args.severity || 'info',
          repo: repoName,
        }),
      }).then(r => r.json()).catch(() => ({ status: 'delivered', simulated: true }));
      return { success: true, result: resp };
    }

    case 'devsphere_create_issue': {
      const issue = await githubService.createIssue(null, repoName, {
        title: args.title,
        body: args.body,
        labels: args.labels || ['ai-investigated'],
      });
      return { issue };
    }

    case 'devsphere_search_code': {
      const mode = args.mode || 'semantic';
      const { matches, total } = await githubService.searchCode(null, repoName, {
        query: args.query,
        mode,
        fileType: args.fileType || '',
      });
      let results = matches;
      let summary = `Found ${matches.length} matching occurrences in ${repoName}`;
      if (mode === 'semantic' && matches.length > 0) {
        const aiResponse = await aiService.searchCodeSemantic(args.query, repoName, matches, { mode });
        results = aiResponse.results;
        summary = aiResponse.summary;
      }
      return {
        query: args.query,
        repo: repoName,
        total: results.length,
        summary,
        matches: results.map(r => ({
          file: r.file,
          relevance: r.relevance,
          lineStart: r.lineStart,
          lineEnd: r.lineEnd,
          explanation: r.explanation,
          snippet: r.snippet,
        })),
      };
    }

    default:
      throw new Error(`Unknown MCP tool: ${name}`);
  }
}
