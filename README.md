# ◆ DevSphere — AI Developer Workspace

<div align="center">

![DevSphere Banner](https://img.shields.io/badge/DevSphere-AI%20Developer%20Workspace-00d4ff?style=for-the-badge&logo=github&logoColor=white)
[![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite%206-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Gemini](https://img.shields.io/badge/Google%20Gemini%202.0-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![MCP](https://img.shields.io/badge/Model%20Context%20Protocol-2024--11--05-7C3AED?style=for-the-badge)](https://modelcontextprotocol.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

<p align="center">
  <strong>The Autonomous AI Developer Workspace & Repository Intelligence Platform</strong><br>
  Analyze code changes, automate pull request reviews, diagnose CI/CD build failures, investigate bugs, file 1-click GitHub issues, dispatch Discord/Slack alerts, and serve Model Context Protocol (MCP) tools to AI agents.
</p>

</div>

---

## 🌟 What is DevSphere?

**DevSphere** bridges GitHub repositories, CI/CD pipelines, LLMs, and AI agents into an interactive command center for engineering teams. Unlike simple chatbots, DevSphere is a full developer workspace providing deep codebase contextual awareness, autonomous workflow actions, and multi-channel team notifications.

---

## 🚀 Key Features

### 1. 🏠 Repository Hub & Architecture Insights
- **Overview Metrics**: Stars, forks, open issues, watchers, and health scores.
- **Language Distribution**: Breakdown bar with byte metrics.
- **Interactive File Explorer**: Full recursive file tree inspection.
- **Branch & Contributor Management**: View branch states and contributor commit frequencies.

### 2. ✨ Ask AI (Code & Timeframe Intelligence)
- Natural language queries across commit history and repository files.
- Example: *"What changed in authentication this week?"* generates an executive summary of commits, modified files, potential security risks, and test coverage gaps.
- Powered by Google Gemini 2.0 with fallback demo intelligence.

### 3. 🔎 Natural Language & Semantic Code Search
- Query codebase logic using natural language (e.g. *"Where is JWT token expiration configured?"*, *"Find Stripe webhook signature verification"*, *"Show Redis distributed lock"*).
- **3 Dynamic Search Modes**: `Semantic AI` (conceptual semantic mapping), `Exact / Regex` (pattern match), and `Symbols` (functions, classes & exports).
- **AI Explanations**: Gemini synthesizes *why* each file answers the query and details its architectural role.
- **Interactive Code Viewer**: Line numbers, target line highlight, relevance score badges (65-99%), 1-click snippet copy, and file path copy.

### 4. 📝 Interactive Commit Timeline & Diff Analyzer
- Chronological commit feed with author avatars, commit SHA, and change stats.
- Multi-file syntax-highlighted diff viewer with colored additions (`+`) and deletions (`-`).

### 5. 🔍 Autonomous AI Pull Request & Code Reviewer
- Multi-file PR inspection with line-by-line diffs.
- Automated severity ratings across **Security, Performance, Maintainability, and Test Coverage**.
- Inline review comments highlighting potential bugs, security gaps, and suggested optimizations.
- **📋 1-Click File Issue for Findings**: File formatted GitHub issues directly from review comments.

### 6. 🐛 Bug Investigator & Root Cause Engine
- Input error logs, stack traces, or incident reports.
- AI locates affected files, explains the exact failure mechanics, and drafts verified fix patches and regression tests.
- **🚀 1-Click Open GitHub Issue**: Structured markdown with reproduction steps and AI tags (`bug`, `ai-investigated`, `p1-high`).
- **⚡ Auto-Apply Fix & PR Exporter**: Creates dedicated fix branches (`fix/ai-patch-...`), writes patches, and opens PRs.
- **📥 Download .patch File**: 1-click export of standard Git diff patches.

### 7. 🧪 Test & Documentation Generator
- **Test Generation**: Automated unit test suites for **Jest, Vitest, PyTest, and Go**.
- **API Documentation**: Markdown and OpenAPI-compliant endpoint documentation generator.

### 8. 🚀 CI/CD Pipeline Monitor & Action Visualizer
- Visual pipeline stage tracker (`Lint` ➔ `Unit Tests` ➔ `Integration Tests` ➔ `Security Scan` ➔ `Build`).
- Formatted log stream with automated **🤖 AI Build Failure Diagnosis**.
- **📢 1-Click Team Alert**: Broadcast build failure diagnoses directly to Discord and Slack.

### 9. ⚡ Multi-Channel Alert & Webhook Hub (Discord / Slack / Email)
- **Discord Rich Embeds**: Color-coded cards (Critical Red, Warning Amber, Info Cyan) with code blocks and metadata.
- **Slack Block Kit**: Structured header, section, and action blocks.
- **Email Digest Gateway**: Formatted HTML notification payloads.
- **Inbound GitHub Event Simulator**: Test push, pull_request, workflow_run, and issues events.

### 10. 🔌 Model Context Protocol (MCP) Server
- Compliant with the open **Model Context Protocol (MCP)** specification.
- Exposes **9 Standard Tools** to AI assistants (Claude Desktop, Cursor IDE, Antigravity):
  - `devsphere_list_repos`, `devsphere_inspect_repo`, `devsphere_get_commits`, `devsphere_query_ai`, `devsphere_search_code`, `devsphere_review_pr`, `devsphere_investigate_bug`, `devsphere_diagnose_cicd`, `devsphere_dispatch_alert`, `devsphere_create_issue`.
- **Dual Transport**: `stdio` transport (`node server/mcpServer.js`) and JSON-RPC 2.0 HTTP transport (`/api/mcp/rpc`).
- **Interactive MCP Playground**: Test tools directly in the browser and copy 1-click agent configs.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite 6, Vanilla CSS Design System (Glassmorphism, Dark Theme, Micro-animations).
- **Backend**: Node.js, Express, `@octokit/rest` (GitHub REST API), `@google/generative-ai` (Gemini API).
- **Protocols**: Model Context Protocol (MCP 2024-11-05), JSON-RPC 2.0, Discord Webhook API, Slack Block Kit.
- **DevOps**: Docker, Docker Compose, Concurrently.

---

## ⚡ Quick Start

### Option 1: Run Locally (Node.js)

#### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/)

```bash
# 1. Clone the repository
git clone https://github.com/Aditya119430/DevSphere.git
cd DevSphere

# 2. Install dependencies
npm run install:all

# 3. Start development servers
npm run dev
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000)

---

### Option 2: Run via Docker (1-Command)

```bash
docker compose up --build
```

Access the full workspace at **http://localhost:5000**.

---

## ⚙️ Configuration & Live Mode

DevSphere runs out-of-the-box in **Demo Mode** with 3 realistic enterprise JavaScript / MERN microservices:
- `auth-service` (JavaScript / Node.js / Express / MongoDB)
- `payment-gateway` (JavaScript / Express / Stripe)
- `ecommerce-api` (JavaScript / MERN / Redis)

To connect your live accounts, click **⚙ Settings** in the top-right navbar:
- **GitHub Token**: Personal Access Token (`repo`, `read:org` scopes).
- **Gemini API Key**: Key from [Google AI Studio](https://aistudio.google.com/).
- **Discord Webhook**: Webhook URL for server notifications.
- **Slack Webhook**: Incoming Webhook URL for team channels.

---

## 🔌 Connecting to Claude Desktop & Cursor IDE (MCP)

Add DevSphere to your `claude_desktop_config.json` or Cursor MCP settings:

```json
{
  "mcpServers": {
    "devsphere": {
      "command": "node",
      "args": ["/path/to/DevSphere/server/mcpServer.js"]
    }
  }
}
```

---

## 📁 Project Structure

```
devsphere/
├── Dockerfile                # Multi-stage production container build
├── docker-compose.yml        # Container orchestration
├── package.json              # Monorepo orchestration scripts
├── README.md
├── server/
│   ├── index.js              # Express application gateway & static server
│   ├── config.js             # Environment configuration
│   ├── mcpServer.js          # Standalone stdio MCP server for AI agents
│   ├── routes/               # API route handlers
│   │   ├── repos.js          # Repositories & Issue creation & PR exporter
│   │   ├── commits.js
│   │   ├── prs.js
│   │   ├── ai.js
│   │   ├── cicd.js
│   │   ├── webhooks.js
│   │   ├── integrations.js   # Discord, Slack & Email dispatcher
│   │   └── mcp.js            # JSON-RPC 2.0 MCP router
│   └── services/             # Core business logic
│       ├── githubService.js  # Octokit + Fallback client
│       ├── aiService.js      # Gemini LLM engine
│       ├── mcpTools.js       # 8 Standard MCP tool definitions & executor
│       ├── webhookService.js # Event broadcaster
│       └── mockData.js       # Enterprise demo fixtures
└── client/
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx           # Main application shell & router
        ├── index.css         # Custom Dark Cyberpunk Design System
        ├── services/api.js   # Frontend API client
        └── components/       # Feature UI components
            ├── RepoHub.jsx
            ├── AskAI.jsx
            ├── CodeSearch.jsx
            ├── CommitsView.jsx
            ├── CodeReview.jsx
            ├── BugInvestigator.jsx
            ├── TestDocGen.jsx
            ├── CicdMonitor.jsx
            ├── WebhookCenter.jsx
            ├── McpHub.jsx
            ├── SettingsModal.jsx
            └── Sidebar.jsx
```

---

## 📄 License

This project is licensed under the MIT License.
