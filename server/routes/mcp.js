import { Router } from 'express';
import { MCP_TOOLS, executeMcpTool } from '../services/mcpTools.js';

export default function mcpRouter(githubService, aiService) {
  const router = Router();

  // GET /api/mcp/tools — List all available MCP tools
  router.get('/tools', (req, res) => {
    res.json({
      server: {
        name: 'devsphere-mcp-server',
        version: '1.0.0',
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
      },
      tools: MCP_TOOLS,
    });
  });

  // GET /api/mcp/config — Pre-configured client configs
  router.get('/config', (req, res) => {
    const cwd = process.cwd().replace(/\\/g, '/');
    res.json({
      claudeDesktop: {
        mcpServers: {
          devsphere: {
            command: 'node',
            args: [`${cwd}/server/mcpServer.js`],
          },
        },
      },
      cursor: {
        mcpServers: {
          devsphere: {
            command: 'node',
            args: [`${cwd}/server/mcpServer.js`],
          },
        },
      },
      antigravity: {
        mcpServers: {
          devsphere: {
            command: 'node',
            args: [`${cwd}/server/mcpServer.js`],
            env: {
              PORT: '5000',
            },
          },
        },
      },
    });
  });

  // POST /api/mcp/rpc — Standard MCP JSON-RPC 2.0 Handler
  router.post('/rpc', async (req, res) => {
    const { jsonrpc, id, method, params } = req.body;

    if (jsonrpc !== '2.0') {
      return res.status(400).json({
        jsonrpc: '2.0',
        id: id || null,
        error: { code: -32600, message: 'Invalid Request: jsonrpc must be "2.0"' },
      });
    }

    try {
      switch (method) {
        case 'initialize':
          return res.json({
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

        case 'tools/list':
          return res.json({
            jsonrpc: '2.0',
            id,
            result: {
              tools: MCP_TOOLS,
            },
          });

        case 'tools/call': {
          const { name, arguments: args } = params || {};
          if (!name) {
            return res.json({
              jsonrpc: '2.0',
              id,
              error: { code: -32602, message: 'Missing tool name in params' },
            });
          }

          const toolResult = await executeMcpTool(name, args || {}, { githubService, aiService });
          return res.json({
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
        }

        default:
          return res.json({
            jsonrpc: '2.0',
            id,
            error: { code: -32601, message: `Method not found: ${method}` },
          });
      }
    } catch (err) {
      console.error('MCP RPC Error:', err);
      return res.json({
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: err.message },
      });
    }
  });

  return router;
}
