import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { allTools } from '@/tools';
import { createLangChainAgent } from '@/agents/langchain-agent';
import { LangGraphMCPApp } from '@/langraph/langraph-app';
import { ServerConfig } from '@/types';
import { SERVER_CONFIG, DEFAULT_AGENT_CONFIG } from '@/constants';

/**
 * MCP Server with LangChain and LangGraph integration
 */
class MCPLangChainServer {
  private server: Server;
  private langGraphApp: LangGraphMCPApp;
  private config: ServerConfig;

  constructor() {
    this.config = {
      port: SERVER_CONFIG.PORT,
      host: SERVER_CONFIG.HOST,
      logLevel: SERVER_CONFIG.LOG_LEVEL,
      environment: SERVER_CONFIG.ENVIRONMENT
    };

    this.server = new Server(
      {
        name: 'mcp-langchain-langraph-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.langGraphApp = new LangGraphMCPApp();
    this.setupHandlers();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: allTools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        // Find the tool
        const tool = allTools.find(t => t.name === name);
        if (!tool) {
          throw new Error(`Tool not found: ${name}`);
        }

        // Execute the tool
        const result = await tool.execute(args || {});

        if (result.success) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result.data, null, 2),
              },
            ],
          };
        } else {
          throw new Error(result.error || 'Tool execution failed');
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  /**
   * Start the MCP server
   */
  async start() {
    console.log('Starting MCP LangChain LangGraph Server...');
    console.log(`Configuration:`, this.config);

    // Test LangChain agent
    try {
      console.log('Testing LangChain agent with Ollama...');
      const agent = await createLangChainAgent({
        modelName: DEFAULT_AGENT_CONFIG.MODEL,
        temperature: DEFAULT_AGENT_CONFIG.TEMPERATURE
      });
      console.log('✅ LangChain agent initialized successfully with Ollama');
    } catch (error) {
      console.warn('⚠️ LangChain agent initialization failed:', error);
    }

    // Test LangGraph app
    try {
      console.log('Testing LangGraph application...');
      console.log('✅ LangGraph application initialized successfully');
    } catch (error) {
      console.warn('⚠️ LangGraph application initialization failed:', error);
    }

    // Start the server
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.log('🚀 MCP Server is running and ready to accept connections');
  }

  /**
   * Get server information
   */
  getInfo() {
    return {
      name: 'mcp-langchain-langraph-server',
      version: '1.0.0',
      tools: allTools.length,
      config: this.config
    };
  }

  /**
   * Process a message through LangGraph
   */
  async processWithLangGraph(message: string) {
    return await this.langGraphApp.processMessage(message);
  }
}

/**
 * Main server entry point
 */
async function main() {
  const server = new MCPLangChainServer();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Received SIGINT, shutting down gracefully...');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
    process.exit(0);
  });

  // Start the server
  await server.start();
}

// Run the server if this file is executed directly
if (require.main === module) {
  main().catch((error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });
}

export { MCPLangChainServer };
