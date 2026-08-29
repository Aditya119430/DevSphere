# ◆ DevSphere — AI Developer Workspace

<div align="center">

![DevSphere Banner](https://img.shields.io/badge/DevSphere-AI%20Developer%20Workspace-00d4ff?style=for-the-badge&logo=github&logoColor=white)
[![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite%206-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Gemini](https://img.shields.io/badge/Google%20Gemini%202.0-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

<p align="center">
  <strong>The Next-Generation AI Developer Workspace & Repository Intelligence Platform</strong><br>
  Analyze code changes, automate pull request reviews, diagnose CI/CD build failures, investigate bugs, and simulate real-time webhooks.
</p>

</div>

---

## 🌟 What is DevSphere?

**DevSphere** bridges GitHub repositories, CI/CD pipelines, and LLMs into an interactive command center for engineering teams. Unlike simple chatbots, DevSphere is a full developer workspace providing deep codebase contextual awareness and automation.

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

### 3. 📝 Interactive Commit Timeline & Diff Analyzer
- Chronological commit feed with author avatars, commit SHA, and change stats.
- Multi-file syntax-highlighted diff viewer with colored additions (`+`) and deletions (`-`).

### 4. 🔍 Autonomous AI Pull Request & Code Reviewer
- Multi-file PR inspection with line-by-line diffs.
- Automated severity ratings across **Security, Performance, Maintainability, and Test Coverage**.
- Inline review comments highlighting potential bugs, security gaps, and suggested optimizations.

### 5. 🐛 Bug Investigator & Root Cause Engine
- Input error logs, stack traces, or incident reports.
- AI locates affected files, explains the exact failure mechanics, and drafts verified fix patches and regression tests.

### 6. 🧪 Test & Documentation Generator
- **Test Generation**: Automated unit test suites for **Jest, Vitest, PyTest, and Go**.
- **API Documentation**: Markdown and OpenAPI-compliant endpoint documentation generator.

### 7. 🚀 CI/CD Pipeline Monitor & Action Visualizer
- Visual pipeline stage tracker (`Lint` ➔ `Unit Tests` ➔ `Integration Tests` ➔ `Security Scan` ➔ `Build`).
- Formatted log stream with automated **🤖 AI Build Failure Diagnosis**.

### 8. ⚡ Webhook Center & Payload Simulator
- Live event stream for `push`, `pull_request`, `workflow_run`, and `issues`.
- 1-click webhook payload generator with interactive JSON inspector.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Vanilla CSS Design System (Glassmorphism, Cyberpunk Dark Theme, Custom Micro-animations).
- **Backend**: Node.js, Express, `@octokit/rest` (GitHub REST API), `@google/generative-ai` (Gemini API).
- **Orchestration**: Concurrently for single-command full-stack development.

---

## ⚡ Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/)

### 1. Clone the repository
```bash
git clone https://github.com/Aditya119430/DevSphere.git
cd DevSphere
```

### 2. Install dependencies
```bash
npm run install:all
```

### 3. Start development servers
```bash
npm run dev
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000)

---

## ⚙️ Configuration & Live Mode

DevSphere runs out-of-the-box in **Demo Mode** with 3 realistic enterprise JavaScript / MERN microservices:
- `auth-service` (JavaScript / Node.js / Express / MongoDB)
- `payment-gateway` (JavaScript / Express / Stripe)
- `ecommerce-api` (JavaScript / MERN / Redis)

To connect your live accounts, click **⚙ Settings** in the top-right navbar:
- **GitHub Token**: Personal Access Token (`repo`, `read:org` scopes).
- **Gemini API Key**: Key from [Google AI Studio](https://aistudio.google.com/).

---

## 📁 Project Structure

```
devsphere/
├── package.json              # Monorepo orchestration scripts
├── .gitignore
├── README.md
├── server/
│   ├── index.js              # Express application gateway
│   ├── config.js             # Environment configuration
│   ├── routes/               # API route handlers
│   │   ├── repos.js
│   │   ├── commits.js
│   │   ├── prs.js
│   │   ├── ai.js
│   │   ├── cicd.js
│   │   ├── webhooks.js
│   │   └── integrations.js
│   └── services/             # Core business logic
│       ├── githubService.js  # Octokit + Fallback client
│       ├── aiService.js      # Gemini LLM engine
│       ├── webhookService.js # Event broadcaster
│       └── mockData.js       # Enterprise demo fixtures
└── client/
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx           # Main application shell
        ├── index.css         # Custom Dark Cyberpunk Design System
        ├── services/api.js   # Frontend API client
        └── components/       # Feature UI components
```

---

## 📄 License

This project is licensed under the MIT License.
