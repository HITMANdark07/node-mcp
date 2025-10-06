import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { allTools } from '@/tools';
import { createLangChainAgent } from '@/agents/langchain-agent';
import { LangGraphMCPApp } from '@/langraph/langraph-app';
import { DEFAULT_AGENT_CONFIG } from '@/constants';

const app = express();
const PORT = process.env.MCP_SERVER_PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize components
let langGraphApp: LangGraphMCPApp;
let langChainAgent: any;

async function initializeComponents() {
  try {
    console.log('🚀 Initializing MCP Server Components...');
    
    // Initialize LangGraph app
    langGraphApp = new LangGraphMCPApp();
    console.log('✅ LangGraph application initialized');
    
    // Initialize LangChain agent
    langChainAgent = await createLangChainAgent({
      modelName: DEFAULT_AGENT_CONFIG.MODEL,
      temperature: DEFAULT_AGENT_CONFIG.TEMPERATURE,
      tools: allTools
    });
    console.log('✅ LangChain agent initialized');
    
    console.log('🎉 All components initialized successfully!');
  } catch (error) {
    console.error('❌ Failed to initialize components:', error);
    process.exit(1);
  }
}

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    model: DEFAULT_AGENT_CONFIG.MODEL,
    tools: allTools.length
  });
});

// List available tools
app.get('/tools', (req, res) => {
  res.json({
    tools: allTools.map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema
    }))
  });
});

// Execute a specific tool
app.post('/tools/:toolName', async (req, res) => {
  try {
    const { toolName } = req.params;
    const args = req.body;

    const tool = allTools.find(t => t.name === toolName);
    if (!tool) {
      return res.status(404).json({ 
        error: `Tool not found: ${toolName}`,
        availableTools: allTools.map(t => t.name)
      });
    }

    const result = await tool.execute(args);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// LangChain agent endpoint
app.post('/agent', async (req, res) => {
  try {
    const { input } = req.body;
    
    if (!input) {
      return res.status(400).json({ error: 'Input is required' });
    }

    const result = await langChainAgent.invoke({ input });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// LangGraph workflow endpoint
app.post('/workflow', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const result = await langGraphApp.processMessage(message);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Web search endpoint
app.post('/search', async (req, res) => {
  try {
    const { query, maxResults = 5, extractContent = true } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const webSearchTool = allTools.find(t => t.name === 'web_search');
    if (!webSearchTool) {
      return res.status(500).json({ error: 'Web search tool not available' });
    }

    const result = await webSearchTool.execute({ query, maxResults, extractContent });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Web scrape endpoint
app.post('/scrape', async (req, res) => {
  try {
    const { url, selector, maxLength = 2000 } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const webScrapeTool = allTools.find(t => t.name === 'web_scrape');
    if (!webScrapeTool) {
      return res.status(500).json({ error: 'Web scrape tool not available' });
    }

    const result = await webScrapeTool.execute({ url, selector, maxLength });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Calculator endpoint
app.post('/calculate', async (req, res) => {
  try {
    const { operation, a, b } = req.body;
    
    if (!operation || a === undefined || b === undefined) {
      return res.status(400).json({ 
        error: 'Operation, a, and b are required',
        example: { operation: 'add', a: 5, b: 3 }
      });
    }

    const calculatorTool = allTools.find(t => t.name === 'calculator');
    if (!calculatorTool) {
      return res.status(500).json({ error: 'Calculator tool not available' });
    }

    const result = await calculatorTool.execute({ operation, a, b });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Text processing endpoint
app.post('/text', async (req, res) => {
  try {
    const { text, operation } = req.body;
    
    if (!text || !operation) {
      return res.status(400).json({ 
        error: 'Text and operation are required',
        example: { text: 'hello world', operation: 'uppercase' }
      });
    }

    const textProcessorTool = allTools.find(t => t.name === 'text_processor');
    if (!textProcessorTool) {
      return res.status(500).json({ error: 'Text processor tool not available' });
    }

    const result = await textProcessorTool.execute({ text, operation });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Data validation endpoint
app.post('/validate', async (req, res) => {
  try {
    const { data, type } = req.body;
    
    if (!data || !type) {
      return res.status(400).json({ 
        error: 'Data and type are required',
        example: { data: 'user@example.com', type: 'email' }
      });
    }

    const dataValidatorTool = allTools.find(t => t.name === 'data_validator');
    if (!dataValidatorTool) {
      return res.status(500).json({ error: 'Data validator tool not available' });
    }

    const result = await dataValidatorTool.execute({ data, type });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    availableEndpoints: [
      'GET /health',
      'GET /tools',
      'POST /tools/:toolName',
      'POST /agent',
      'POST /workflow',
      'POST /search',
      'POST /scrape',
      'POST /calculate',
      'POST /text',
      'POST /validate'
    ]
  });
});

// Start server
async function startServer() {
  await initializeComponents();
  
  app.listen(PORT, () => {
    console.log(`🚀 MCP HTTP Server running on http://localhost:${PORT}`);
    console.log(`📋 Available endpoints:`);
    console.log(`   GET  /health - Health check`);
    console.log(`   GET  /tools - List available tools`);
    console.log(`   POST /tools/:toolName - Execute specific tool`);
    console.log(`   POST /agent - LangChain agent`);
    console.log(`   POST /workflow - LangGraph workflow`);
    console.log(`   POST /search - Web search`);
    console.log(`   POST /scrape - Web scraping`);
    console.log(`   POST /calculate - Calculator`);
    console.log(`   POST /text - Text processing`);
    console.log(`   POST /validate - Data validation`);
    console.log(`\n🎯 Model: ${DEFAULT_AGENT_CONFIG.MODEL}`);
    console.log(`🔧 Tools: ${allTools.length}`);
  });
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
