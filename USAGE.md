# MCP Server Usage Guide

## 🚀 Quick Start

### 1. Setup Environment
Create a `.env` file in the project root:
```env
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=gpt-oss:20b
OLLAMA_TEMPERATURE=0.7

# MCP Server Configuration
MCP_SERVER_PORT=3000
MCP_SERVER_HOST=localhost

# Application Configuration
NODE_ENV=development
LOG_LEVEL=info
```

### 2. Start Ollama (if not running)
Make sure Ollama is running on your system:
```bash
# Start Ollama service
ollama serve

# Pull your model (if not already pulled)
ollama pull gpt-oss:20b
```

### 3. Start the MCP Server

#### Option A: HTTP Server (Recommended for testing)
```bash
# Start HTTP server for easy testing with curl
npm run http

# Or with hot reload
npm run http:watch
```

#### Option B: Standard MCP Server
```bash
# Development mode (stdio-based)
npm run dev

# Production mode
npm run build
npm start
```

## 🛠️ Available Commands

### Development
```bash
npm run dev          # Start MCP server in development mode
npm run dev:watch    # Start MCP server with hot reload
npm run http          # Start HTTP server for testing
npm run http:watch    # Start HTTP server with hot reload
npm run build        # Build for production
npm start            # Start production server
```

### Testing
```bash
npm run test         # Run tests (if available)
npx tsc --noEmit     # Type check without building
```

## 🔧 Configuration

### Model Configuration
Edit `src/constants/index.ts` to change default models:
```typescript
export const OLLAMA_CONFIG = {
  MODEL: 'gpt-oss:20b',  // Change this to your preferred model
  // ... other settings
} as const;
```

### Available Models
- `gpt-oss:20b` (your custom model)
- `llama3.1`
- `mistral`
- `codestral`
- `qwen2`
- `gemma`

## 🎯 Using the Server

### 1. MCP Protocol
The server implements the Model Context Protocol (MCP) and provides:

#### Available Tools:
- **Calculator**: Basic arithmetic operations
- **Text Processor**: Text manipulation (uppercase, lowercase, reverse, etc.)
- **Data Validator**: Pattern validation (email, phone, URL, etc.)
- **Web Search**: Search the web for information and extract content
- **Web Scrape**: Scrape content from specific web pages

#### Tool Usage Examples:
```typescript
// Calculator
{
  "name": "calculator",
  "arguments": {
    "operation": "multiply",
    "a": 15,
    "b": 23
  }
}

// Text Processor
{
  "name": "text_processor",
  "arguments": {
    "text": "hello world",
    "operation": "uppercase"
  }
}

// Data Validator
{
  "name": "data_validator",
  "arguments": {
    "data": "user@example.com",
    "type": "email"
  }
}

// Web Search
{
  "name": "web_search",
  "arguments": {
    "query": "artificial intelligence trends 2024",
    "maxResults": 5,
    "extractContent": true
  }
}

// Web Scrape
{
  "name": "web_scrape",
  "arguments": {
    "url": "https://example.com/article",
    "selector": "main article",
    "maxLength": 2000
  }
}
```

### 2. LangChain Agent
Use the LangChain agent for complex reasoning:
```typescript
import { createLangChainAgent } from './src/agents/langchain-agent';

const agent = await createLangChainAgent({
  modelName: 'gpt-oss:20b',
  temperature: 0.7
});

const result = await agent.invoke({
  input: 'Calculate 25 * 4 and validate the result'
});
```

### 3. LangGraph Application
Use LangGraph for stateful workflows:
```typescript
import { LangGraphMCPApp } from './src/langraph/langraph-app';

const app = new LangGraphMCPApp();
const result = await app.processMessage(
  'Search the web for information about TypeScript and summarize the key points'
);
```

## 🔍 Testing the Server

### 1. Check Server Status
```bash
# Start the server
npm run dev

# You should see:
# ✅ LangChain agent initialized successfully with Ollama
# ✅ LangGraph application initialized successfully
# 🚀 MCP Server is running and ready to accept connections
```

### 2. Test Tools with HTTP Server
```bash
# Start the HTTP server
npm run http

# Test in another terminal:

# Health check
curl http://localhost:3000/health

# List available tools
curl http://localhost:3000/tools

# Test calculator
curl -X POST http://localhost:3000/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation": "multiply", "a": 15, "b": 23}'

# Test web search
curl -X POST http://localhost:3000/search \
  -H "Content-Type: application/json" \
  -d '{"query": "artificial intelligence", "maxResults": 3}'

# Test LangChain agent
curl -X POST http://localhost:3000/agent \
  -H "Content-Type: application/json" \
  -d '{"input": "Calculate 25 * 4 and explain the result"}'

# Test LangGraph workflow
curl -X POST http://localhost:3000/workflow \
  -H "Content-Type: application/json" \
  -d '{"message": "Search for TypeScript information and summarize it"}'
```

### 3. Test LangChain Agent
```typescript
// In a separate script or test file
import { runAgentExample } from './src/agents/langchain-agent';

const result = await runAgentExample();
console.log(result);
```

## 🐛 Troubleshooting

### Common Issues:

1. **Ollama not running**:
   ```bash
   # Start Ollama
   ollama serve
   ```

2. **Model not found**:
   ```bash
   # Pull the model
   ollama pull gpt-oss:20b
   ```

3. **Port already in use**:
   ```bash
   # Change port in .env
   MCP_SERVER_PORT=3001
   ```

4. **TypeScript errors**:
   ```bash
   # Clean and rebuild
   npm run clean
   npm run build
   ```

## 📝 Example Usage Scenarios

### Scenario 1: Simple Calculation
```typescript
const app = new LangGraphMCPApp();
const result = await app.processMessage('What is 15 * 23?');
// Result will use the calculator tool and return 345
```

### Scenario 2: Text Processing
```typescript
const result = await app.processMessage('Convert "hello world" to uppercase');
// Result will use the text processor tool
```

### Scenario 3: Data Validation
```typescript
const result = await app.processMessage('Is "user@example.com" a valid email?');
// Result will use the data validator tool
```

### Scenario 4: Web Search
```typescript
const result = await app.processMessage('Search for "machine learning trends 2024" and summarize the findings');
// Result will use the web search tool to find and summarize information
```

### Scenario 5: Web Scraping
```typescript
const result = await app.processMessage('Scrape content from https://example.com and extract the main article');
// Result will use the web scrape tool to extract content from a specific URL
```

### Scenario 6: Complex Workflow with Web Search
```typescript
const result = await app.processMessage(
  'Search for "artificial intelligence news", then calculate how many years it has been since AI was first mentioned, and validate if the result is a reasonable number'
);
// Result will use web search, calculator, and data validation tools in sequence
```

## 🎉 Next Steps

1. **Customize Tools**: Add your own tools in `src/tools/`
2. **Extend LangGraph**: Create more complex workflows
3. **Add Authentication**: Implement security if needed
4. **Deploy**: Set up for production deployment
5. **Monitor**: Add logging and monitoring

Your MCP server is now ready to use with your local Ollama GPT-OSS model!
