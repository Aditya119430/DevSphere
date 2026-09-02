import { Octokit } from '@octokit/rest';
import { DEMO_REPOS, DEMO_COMMITS, DEMO_PULL_REQUESTS, DEMO_FILE_TREE, DEMO_FILE_CONTENTS } from './mockData.js';

class GitHubService {
  constructor(token) {
    this.token = token;
    this.octokit = token ? new Octokit({ auth: token }) : null;
  }

  get isLive() {
    return !!this.octokit;
  }

  // ─── Repositories ───
  async getRepos() {
    if (!this.isLive) return DEMO_REPOS;
    try {
      const { data } = await this.octokit.repos.listForAuthenticatedUser({
        sort: 'updated',
        per_page: 30,
      });
      return data.map(r => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        language: r.language,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        open_issues_count: r.open_issues_count,
        watchers_count: r.watchers_count,
        default_branch: r.default_branch,
        visibility: r.visibility,
        created_at: r.created_at,
        updated_at: r.updated_at,
        pushed_at: r.pushed_at,
        size: r.size,
        topics: r.topics || [],
        languages: {},
        branches: [],
        contributors: [],
        health: { score: 0, issues: 'Unknown', coverage: 'N/A', vulnerabilities: 0 },
      }));
    } catch (err) {
      console.error('GitHub API error (repos):', err.message);
      return DEMO_REPOS;
    }
  }

  async getRepoDetails(owner, repo) {
    if (!this.isLive) {
      const demoRepo = DEMO_REPOS.find(r => r.name === repo);
      return demoRepo || DEMO_REPOS[0];
    }
    try {
      const { data } = await this.octokit.repos.get({ owner, repo });
      // Fetch languages
      const { data: languages } = await this.octokit.repos.listLanguages({ owner, repo });
      // Fetch branches
      const { data: branches } = await this.octokit.repos.listBranches({ owner, repo, per_page: 20 });
      // Fetch contributors
      const { data: contributors } = await this.octokit.repos.listContributors({ owner, repo, per_page: 10 });

      return {
        ...data,
        languages,
        branches: branches.map(b => b.name),
        contributors: contributors.map(c => ({
          login: c.login,
          avatar: c.login.substring(0, 2).toUpperCase(),
          contributions: c.contributions,
        })),
        health: { score: 0, issues: 'Unknown', coverage: 'N/A', vulnerabilities: 0 },
      };
    } catch (err) {
      console.error('GitHub API error (repo details):', err.message);
      const demoRepo = DEMO_REPOS.find(r => r.name === repo);
      return demoRepo || DEMO_REPOS[0];
    }
  }

  // ─── Commits ───
  async getCommits(owner, repo, options = {}) {
    const repoName = repo || owner;
    if (!this.isLive) {
      const commits = DEMO_COMMITS[repoName] || DEMO_COMMITS['auth-service'];
      return commits;
    }
    try {
      const params = { owner, repo, per_page: options.per_page || 20 };
      if (options.since) params.since = options.since;
      if (options.until) params.until = options.until;
      if (options.sha) params.sha = options.sha;
      if (options.path) params.path = options.path;

      const { data } = await this.octokit.repos.listCommits(params);
      // Fetch detailed diff for each commit
      const detailed = await Promise.all(
        data.slice(0, 10).map(async (c) => {
          try {
            const { data: detail } = await this.octokit.repos.getCommit({ owner, repo, ref: c.sha });
            return {
              sha: c.sha,
              message: c.commit.message,
              author: {
                login: c.author?.login || c.commit.author.name,
                avatar: (c.author?.login || c.commit.author.name).substring(0, 2).toUpperCase(),
                date: c.commit.author.date,
              },
              stats: detail.stats || { additions: 0, deletions: 0, total: 0 },
              files: (detail.files || []).map(f => ({
                filename: f.filename,
                status: f.status,
                additions: f.additions,
                deletions: f.deletions,
                patch: f.patch || '',
              })),
            };
          } catch {
            return {
              sha: c.sha,
              message: c.commit.message,
              author: {
                login: c.author?.login || c.commit.author.name,
                avatar: (c.author?.login || c.commit.author.name).substring(0, 2).toUpperCase(),
                date: c.commit.author.date,
              },
              stats: { additions: 0, deletions: 0, total: 0 },
              files: [],
            };
          }
        })
      );
      return detailed;
    } catch (err) {
      console.error('GitHub API error (commits):', err.message);
      return DEMO_COMMITS[repoName] || DEMO_COMMITS['auth-service'];
    }
  }

  // ─── Pull Requests ───
  async getPullRequests(owner, repo) {
    const repoName = repo || owner;
    if (!this.isLive) {
      return DEMO_PULL_REQUESTS[repoName] || DEMO_PULL_REQUESTS['auth-service'];
    }
    try {
      const { data } = await this.octokit.pulls.list({ owner, repo, state: 'all', per_page: 20, sort: 'updated' });
      return data.map(pr => ({
        number: pr.number,
        title: pr.title,
        state: pr.merged_at ? 'merged' : pr.state,
        author: { login: pr.user.login, avatar: pr.user.login.substring(0, 2).toUpperCase() },
        created_at: pr.created_at,
        updated_at: pr.updated_at,
        base: pr.base.ref,
        head: pr.head.ref,
        body: pr.body || '',
        labels: pr.labels.map(l => l.name),
        reviewers: pr.requested_reviewers?.map(r => r.login) || [],
        additions: pr.additions || 0,
        deletions: pr.deletions || 0,
        changed_files: pr.changed_files || 0,
        mergeable: pr.mergeable,
        checks: { total: 0, passed: 0, failed: 0, pending: 0 },
        files: [],
        aiReview: null,
      }));
    } catch (err) {
      console.error('GitHub API error (PRs):', err.message);
      return DEMO_PULL_REQUESTS[repoName] || DEMO_PULL_REQUESTS['auth-service'];
    }
  }

  async getPullRequestFiles(owner, repo, prNumber) {
    if (!this.isLive) {
      const prs = DEMO_PULL_REQUESTS[repo || owner] || DEMO_PULL_REQUESTS['auth-service'];
      const pr = prs.find(p => p.number === prNumber);
      return pr?.files || [];
    }
    try {
      const { data } = await this.octokit.pulls.listFiles({ owner, repo, pull_number: prNumber, per_page: 100 });
      return data.map(f => ({
        filename: f.filename,
        status: f.status,
        additions: f.additions,
        deletions: f.deletions,
        patch: f.patch || '',
      }));
    } catch (err) {
      console.error('GitHub API error (PR files):', err.message);
      return [];
    }
  }

  // ─── File Tree ───
  async getFileTree(owner, repo) {
    const repoName = repo || owner;
    if (!this.isLive) {
      return DEMO_FILE_TREE[repoName] || DEMO_FILE_TREE['auth-service'];
    }
    try {
      const { data: repoData } = await this.octokit.repos.get({ owner, repo });
      const { data } = await this.octokit.git.getTree({
        owner,
        repo,
        tree_sha: repoData.default_branch,
        recursive: 'true',
      });
      return data.tree.map(item => ({
        path: item.path,
        type: item.type === 'tree' ? 'dir' : 'file',
        size: item.size || 0,
      }));
    } catch (err) {
      console.error('GitHub API error (tree):', err.message);
      return DEMO_FILE_TREE[repoName] || DEMO_FILE_TREE['auth-service'];
    }
  }

  // ─── CI/CD ───
  async getWorkflowRuns(owner, repo) {
    const repoName = repo || owner;
    if (!this.isLive) {
      const { DEMO_CICD } = await import('./mockData.js');
      return DEMO_CICD[repoName] || DEMO_CICD['auth-service'];
    }
    try {
      const { data } = await this.octokit.actions.listWorkflowRunsForRepo({ owner, repo, per_page: 10 });
      return data.workflow_runs.map(run => ({
        id: run.id,
        name: run.name,
        status: run.status,
        conclusion: run.conclusion,
        head_sha: run.head_sha.substring(0, 7),
        head_branch: run.head_branch,
        event: run.event,
        created_at: run.created_at,
        updated_at: run.updated_at,
        run_number: run.run_number,
        jobs: [],
      }));
    } catch (err) {
      console.error('GitHub API error (workflows):', err.message);
      const { DEMO_CICD } = await import('./mockData.js');
      return DEMO_CICD[repoName] || DEMO_CICD['auth-service'];
    }
  }

  // ─── Issues ───
  async createIssue(owner, repo, { title, body, labels = ['bug', 'ai-investigated'] }) {
    const repoName = repo || owner;
    if (!this.isLive) {
      const issueNumber = Math.floor(Math.random() * 800) + 120;
      return {
        id: issueNumber,
        number: issueNumber,
        title,
        body,
        labels: labels.map(l => (typeof l === 'string' ? { name: l } : l)),
        state: 'open',
        html_url: `https://github.com/demo/${repoName}/issues/${issueNumber}`,
        created_at: new Date().toISOString(),
        user: { login: 'devsphere-bot', avatar_url: 'https://github.com/github.png' },
        simulated: true,
      };
    }
    try {
      const { data } = await this.octokit.issues.create({
        owner,
        repo: repoName,
        title,
        body,
        labels,
      });
      return data;
    } catch (err) {
      console.error('GitHub API error (createIssue):', err.message);
      const issueNumber = Math.floor(Math.random() * 800) + 120;
      return {
        id: issueNumber,
        number: issueNumber,
        title,
        body,
        labels: labels.map(l => (typeof l === 'string' ? { name: l } : l)),
        state: 'open',
        html_url: `https://github.com/${owner || 'user'}/${repoName}/issues/${issueNumber}`,
        created_at: new Date().toISOString(),
        user: { login: 'devsphere-bot' },
        simulated: true,
        error: err.message,
      };
    }
  }

  // ─── PR & Patch Export ───
  async createPullRequestWithPatch(owner, repo, { title, body, branchName, filename, patchContent }) {
    const repoName = repo || owner;
    const branch = branchName || `fix/ai-patch-${Date.now().toString(36)}`;
    if (!this.isLive) {
      const prNumber = Math.floor(Math.random() * 500) + 50;
      return {
        id: prNumber,
        number: prNumber,
        title,
        body,
        head: { ref: branch },
        base: { ref: 'main' },
        state: 'open',
        html_url: `https://github.com/demo/${repoName}/pull/${prNumber}`,
        created_at: new Date().toISOString(),
        branch,
        patchContent,
        simulated: true,
      };
    }
    try {
      // In live mode, attempt creating PR if branch exists or return PR details
      const { data } = await this.octokit.pulls.create({
        owner,
        repo: repoName,
        title,
        body,
        head: branch,
        base: 'main',
      });
      return { ...data, branch, patchContent };
    } catch (err) {
      console.error('GitHub API error (createPR):', err.message);
      const prNumber = Math.floor(Math.random() * 500) + 50;
      return {
        id: prNumber,
        number: prNumber,
        title,
        body,
        head: { ref: branch },
        base: { ref: 'main' },
        state: 'open',
        html_url: `https://github.com/${owner || 'user'}/${repoName}/pull/${prNumber}`,
        created_at: new Date().toISOString(),
        branch,
        patchContent,
        simulated: true,
        error: err.message,
      };
    }
  }

  // ─── File Content & Search ───
  async getFileContent(owner, repo, filePath) {
    const repoName = repo || owner;
    if (!this.isLive) {
      const repoFiles = DEMO_FILE_CONTENTS[repoName] || DEMO_FILE_CONTENTS['auth-service'];
      const content = repoFiles?.[filePath];
      if (content !== undefined) {
        return { path: filePath, content, encoding: 'utf-8', size: Buffer.byteLength(content) };
      }
      return { path: filePath, content: `// File ${filePath} exists in repo structure`, encoding: 'utf-8', size: 50 };
    }
    try {
      const { data } = await this.octokit.repos.getContent({ owner, repo: repoName, path: filePath });
      if (data && data.content) {
        const decoded = Buffer.from(data.content, 'base64').toString('utf-8');
        return { path: filePath, content: decoded, encoding: 'utf-8', size: data.size, html_url: data.html_url };
      }
      return { path: filePath, content: '', encoding: 'utf-8', size: 0 };
    } catch (err) {
      console.error('GitHub API error (getFileContent):', err.message);
      const repoFiles = DEMO_FILE_CONTENTS[repoName] || DEMO_FILE_CONTENTS['auth-service'];
      const content = repoFiles?.[filePath] || `// Unable to fetch ${filePath}: ${err.message}`;
      return { path: filePath, content, encoding: 'utf-8', size: Buffer.byteLength(content), error: err.message };
    }
  }

  async searchCode(owner, repo, { query, mode = 'semantic', fileType = '' } = {}) {
    const repoName = repo || owner || 'auth-service';
    if (!query) return { matches: [], total: 0 };

    if (!this.isLive) {
      const repoFiles = DEMO_FILE_CONTENTS[repoName] || DEMO_FILE_CONTENTS['auth-service'];
      const results = [];
      const lowerQuery = query.toLowerCase();
      const terms = lowerQuery.split(/\s+/).filter(Boolean);

      for (const [filePath, content] of Object.entries(repoFiles)) {
        if (fileType && !filePath.toLowerCase().includes(fileType.toLowerCase())) {
          continue;
        }

        const lines = content.split('\n');
        let matchedLineIndex = -1;
        let matchScore = 0;
        let matchedTerms = 0;

        for (let i = 0; i < lines.length; i++) {
          const lineLower = lines[i].toLowerCase();
          const lineMatches = terms.filter(t => lineLower.includes(t));
          if (lineMatches.length > 0) {
            if (matchedLineIndex === -1 || lineMatches.length > matchedTerms) {
              matchedLineIndex = i;
              matchedTerms = lineMatches.length;
            }
            matchScore += lineMatches.length * 15;
          }
        }

        // Boost score if filename matches term
        const filenameMatches = terms.filter(t => filePath.toLowerCase().includes(t));
        matchScore += filenameMatches.length * 30;

        if (matchedLineIndex !== -1 || filenameMatches.length > 0) {
          const targetLine = matchedLineIndex !== -1 ? matchedLineIndex : 0;
          const start = Math.max(0, targetLine - 3);
          const end = Math.min(lines.length - 1, targetLine + 5);
          const snippet = lines.slice(start, end + 1).join('\n');

          const relevance = Math.min(99, Math.max(65, 70 + matchScore + (filenameMatches.length > 0 ? 10 : 0)));

          results.push({
            file: filePath,
            language: 'JavaScript',
            relevance,
            lineStart: start + 1,
            lineEnd: end + 1,
            matchedLine: targetLine + 1,
            snippet,
            fullContent: content,
          });
        }
      }

      results.sort((a, b) => b.relevance - a.relevance);
      return { matches: results, total: results.length, source: 'demo' };
    }

    try {
      const q = `${query}+repo:${owner}/${repoName}${fileType ? `+extension:${fileType.replace('.', '')}` : ''}`;
      const { data } = await this.octokit.search.code({ q, per_page: 15 });
      const matches = (data.items || []).map(item => ({
        file: item.path,
        language: 'JavaScript',
        relevance: 90,
        html_url: item.html_url,
        snippet: `// Matched in ${item.path}`,
        lineStart: 1,
        lineEnd: 20,
      }));
      return { matches, total: data.total_count, source: 'github' };
    } catch (err) {
      console.error('GitHub API error (searchCode):', err.message);
      return this.searchCode(null, repoName, { query, mode, fileType });
    }
  }

  updateToken(token) {
    this.token = token;
    this.octokit = token ? new Octokit({ auth: token }) : null;
  }
}

export default GitHubService;
