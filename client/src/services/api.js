const API_BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

const api = {
  // Health
  health: () => request('/health'),

  // Config
  setConfig: (config) => request('/config', { method: 'POST', body: JSON.stringify(config) }),

  // Repos & Issues & Patches
  getRepos: () => request('/repos'),
  getRepoDetails: (owner, repo) => request(`/repos/${owner}/${repo}`),
  getFileTree: (owner, repo) => request(`/repos/${owner}/${repo}/tree`),
  getFileContent: (repo, path, owner) => request(owner ? `/repos/${owner}/${repo}/content?path=${encodeURIComponent(path)}` : `/repos/${repo}/content?path=${encodeURIComponent(path)}`),
  createIssue: (repo, issueData) => request(`/repos/${repo}/issues`, { method: 'POST', body: JSON.stringify(issueData) }),
  exportPatch: (repo, patchData) => request(`/repos/${repo}/export-patch`, { method: 'POST', body: JSON.stringify(patchData) }),

  // Commits
  getCommits: (repo, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/commits/${repo}${qs ? `?${qs}` : ''}`);
  },

  // Pull Requests
  getPullRequests: (repo) => request(`/prs/${repo}`),
  getPRFiles: (repo, number) => request(`/prs/${repo}/${number}/files`),
  reviewPR: (prData) => request('/prs/review', { method: 'POST', body: JSON.stringify({ prData }) }),

  // AI & Code Search
  searchCode: (query, repo, mode = 'semantic', fileType = '') =>
    request('/ai/search-code', { method: 'POST', body: JSON.stringify({ query, repo, mode, fileType }) }),
  queryAI: (query, repo) => request('/ai/query', { method: 'POST', body: JSON.stringify({ query, repo }) }),
  analyzeCommits: (commits, query) => request('/ai/analyze-commits', { method: 'POST', body: JSON.stringify({ commits, query }) }),
  investigateBug: (bugReport, repo) => request('/ai/investigate-bug', { method: 'POST', body: JSON.stringify({ bugReport, repo }) }),
  generateTests: (code, framework) => request('/ai/generate-tests', { method: 'POST', body: JSON.stringify({ code, framework }) }),
  generateDocs: (code, format) => request('/ai/generate-docs', { method: 'POST', body: JSON.stringify({ code, format }) }),
  analyzeBuild: (logs, context) => request('/ai/analyze-build', { method: 'POST', body: JSON.stringify({ logs, context }) }),

  // CI/CD
  getCICD: (repo) => request(`/cicd/${repo}`),

  // Webhooks
  getWebhooks: (repo) => {
    const qs = repo ? `?repo=${repo}` : '';
    return request(`/webhooks${qs}`);
  },
  simulateWebhook: (type, repo) => request('/webhooks/simulate', { method: 'POST', body: JSON.stringify({ type, repo }) }),

  // Integrations
  getIntegrationStatus: () => request('/integrations/status'),
  updateIntegrationConfig: (config) => request('/integrations/config', { method: 'POST', body: JSON.stringify(config) }),
  sendNotification: (data) => request('/integrations/notify', { method: 'POST', body: JSON.stringify(data) }),
  getIntegrationLogs: () => request('/integrations/logs'),

  // MCP Server
  getMcpTools: () => request('/mcp/tools'),
  getMcpConfig: () => request('/mcp/config'),
  callMcpRpc: (rpcData) => request('/mcp/rpc', { method: 'POST', body: JSON.stringify(rpcData) }),
};

export default api;
