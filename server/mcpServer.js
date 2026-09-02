#!/usr/bin/env node
import readline from 'readline';
import config from './config.js';
import GitHubService from './services/githubService.js';
import AIService from './services/aiService.js';
import { MCP_TOOLS, executeMcpTool } from './services/mcpTools.js';

const githubService = new GitHubService(config.github.token);
const aiService = new AIService(config.gemini.apiKey);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false,
});

function sendResponse(response) {
  process.stdout.write(JSON.stringify(response) + '\n');
}

rl.on('line', async (line) => {
  if (!line.trim()) return;

  let request;
  try {
    request = JSON.parse(line);
  } catch (err) {
    sendResponse({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error' },
    });
    return;
  }

  const { jsonrpc, id, method, params } = request;

  try {
    switch (method) {
      case 'initialize':
        sendResponse({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            serverInfo: {
              name: 'devsphere-mcp-server',
              version: '1.0.0',
            },
            capabilities: {
              tools: { listChanged: false },
            },
          },
        });
        break;

      case 'tools/list':
        sendResponse({
          jsonrpc: '2.0',
          id,
          result: {
            tools: MCP_TOOLS,
          },
        });
        break;

      case 'tools/call': {
        const { name, arguments: args } = params || {};
        if (!name) {
          sendResponse({
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Missing tool name in params' },
          });
          return;
        }

        const toolResult = await executeMcpTool(name, args || {}, { githubService, aiService });
        sendResponse({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult, null, 2),
              },
            ],
          },
        });
        break;
      }

      default:
        sendResponse({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        });
        break;
    }
  } catch (err) {
    sendResponse({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err.message },
    });
  }
});
