import { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import RepoHub from './components/RepoHub.jsx';
import AskAI from './components/AskAI.jsx';
import CodeSearch from './components/CodeSearch.jsx';
import CommitsView from './components/CommitsView.jsx';
import CodeReview from './components/CodeReview.jsx';
import BugInvestigator from './components/BugInvestigator.jsx';
import TestDocGen from './components/TestDocGen.jsx';
import CicdMonitor from './components/CicdMonitor.jsx';
import WebhookCenter from './components/WebhookCenter.jsx';
import McpHub from './components/McpHub.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import api from './services/api.js';

const VIEWS = {
  REPO_HUB: 'repo-hub',
  ASK_AI: 'ask-ai',
  CODE_SEARCH: 'code-search',
  COMMITS: 'commits',
  CODE_REVIEW: 'code-review',
  BUG_INVESTIGATOR: 'bug-investigator',
  TEST_DOC_GEN: 'test-doc-gen',
  MCP_HUB: 'mcp-hub',
  CICD: 'cicd',
  WEBHOOKS: 'webhooks',
};

export default function App() {
  const [repos, setRepos] = useState([]);
  const [activeRepo, setActiveRepo] = useState(null);
  const [activeView, setActiveView] = useState(VIEWS.REPO_HUB);
  const [showSettings, setShowSettings] = useState(false);
  const [serviceStatus, setServiceStatus] = useState({ github: 'demo', ai: 'demo' });
  const [loading, setLoading] = useState(true);

  const fetchRepos = useCallback(async () => {
    try {
      const data = await api.getRepos();
      setRepos(data.repos);
      setServiceStatus(prev => ({ ...prev, github: data.source }));
      if (data.repos.length > 0 && !activeRepo) {
        setActiveRepo(data.repos[0]);
      }
    } catch (err) {
      console.error('Failed to load repos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRepos();
  }, [fetchRepos]);

  const handleConfigSave = async (config) => {
    try {
      const status = await api.setConfig(config);
      setServiceStatus(status);
      await fetchRepos();
    } catch (err) {
      console.error('Failed to save config:', err);
    }
    setShowSettings(false);
  };

  const renderView = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="loading-spinner" />
          <div className="loading-text">Initializing DevSphere...</div>
        </div>
      );
    }

    const repoName = activeRepo?.name || 'auth-service';

    switch (activeView) {
      case VIEWS.REPO_HUB:
        return <RepoHub repo={activeRepo} />;
      case VIEWS.ASK_AI:
        return <AskAI repoName={repoName} />;
      case VIEWS.CODE_SEARCH:
        return <CodeSearch repoName={repoName} onNavigateView={setActiveView} />;
      case VIEWS.COMMITS:
        return <CommitsView repoName={repoName} />;
      case VIEWS.CODE_REVIEW:
        return <CodeReview repoName={repoName} />;
      case VIEWS.BUG_INVESTIGATOR:
        return <BugInvestigator repoName={repoName} />;
      case VIEWS.TEST_DOC_GEN:
        return <TestDocGen repoName={repoName} />;
      case VIEWS.MCP_HUB:
        return <McpHub repoName={repoName} />;
      case VIEWS.CICD:
        return <CicdMonitor repoName={repoName} />;
      case VIEWS.WEBHOOKS:
        return <WebhookCenter repoName={repoName} />;
      default:
        return <RepoHub repo={activeRepo} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        repo={activeRepo}
        views={VIEWS}
      />
      <div className="main-area">
        <Navbar
          repos={repos}
          activeRepo={activeRepo}
          onRepoChange={setActiveRepo}
          onSettingsClick={() => setShowSettings(true)}
          serviceStatus={serviceStatus}
        />
        <div className="content-area">
          {renderView()}
        </div>
      </div>
      {showSettings && (
        <SettingsModal
          onSave={handleConfigSave}
          onClose={() => setShowSettings(false)}
          serviceStatus={serviceStatus}
        />
      )}
    </div>
  );
}
