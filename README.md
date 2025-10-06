# MCP LangChain LangGraph Server

A comprehensive TypeScript boilerplate for building MCP (Model Context Protocol) servers with LangChain.js and LangGraph.js integration.

## 🚀 Features

- **MCP Server**: Full MCP protocol implementation with TypeScript
- **LangChain Integration**: Seamless integration with LangChain.js agents and tools
- **LangGraph Support**: Stateful, multi-actor applications with LangGraph.js
- **Type Safety**: Full TypeScript support with strict type checking
- **Modular Architecture**: Clean, extensible code structure
- **Example Tools**: Built-in calculator, text processor, and data validator tools
- **Environment Configuration**: Flexible configuration via environment variables

## 📁 Project Structure

```
mcp-langchain-langraph-server/
├── src/
│   ├── types/           # TypeScript type definitions
│   ├── constants/       # Configuration constants
│   ├── tools/           # MCP tools implementation
│   ├── agents/          # LangChain agent configurations
│   ├── langraph/        # LangGraph application logic
│   └── server.ts        # Main MCP server
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── env.example          # Environment variables template
└── README.md           # This file
```

## 🛠️ Installation

### Prerequisites
- **Node.js**: Version 20.0.0 or higher
- **npm**: Latest version

1. **Clone or create the project**:
   ```bash
   mkdir mcp-langchain-langraph-server
   cd mcp-langchain-langraph-server
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and configure Ollama:
   ```env
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=gpt-oss:20b
   OLLAMA_TEMPERATURE=0.7
   ```

## 🚀 Quick Start

### Development Mode

```bash
# Run in development mode with hot reload
npm run dev:watch

# Or run once
npm run dev
```

### Production Mode

```bash
# Build the project
npm run build

# Start the server
npm start
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OLLAMA_BASE_URL` | Ollama server URL | http://localhost:11434 |
| `OLLAMA_MODEL` | Ollama model name | gpt-oss:20b |
| `OLLAMA_TEMPERATURE` | Model temperature | 0.7 |
| `OLLAMA_MAX_TOKENS` | Maximum tokens | 1000 |
| `MCP_SERVER_PORT` | MCP server port | 3000 |
| `MCP_SERVER_HOST` | MCP server host | localhost |
| `LANGCHAIN_TRACING_V2` | Enable LangChain tracing | false |
| `LANGCHAIN_PROJECT` | LangChain project name | mcp-langchain-server |
| `NODE_ENV` | Environment mode | development |
| `LOG_LEVEL` | Logging level | info |

### Latest Library Versions
- **LangChain.js**: v0.3.0 (stable)
- **LangGraph.js**: v0.4.9 (latest)
- **LangChain Ollama**: v0.1.0 (latest)
- **MCP SDK**: v1.0.0 (stable)
- **TypeScript**: v5.3.3 (latest)
- **Node.js**: v20+ (required)

### Configuration Constants

The project uses a centralized constants file (`src/constants/index.ts`) for all configuration:

- **Ollama Configuration**: Model settings, base URL, temperature
- **Available Models**: Predefined list of supported Ollama models
- **Server Configuration**: Port, host, logging settings
- **Default Agent Config**: Default settings for LangChain agents

This approach provides:
- ✅ **Centralized Configuration**: All settings in one place
- ✅ **Type Safety**: TypeScript constants with proper typing
- ✅ **Environment Override**: Environment variables override defaults
- ✅ **Easy Maintenance**: Change models or settings in one location

## 🛠️ Built-in Tools

### 1. Calculator Tool
Performs basic arithmetic operations:
```typescript
{
  operation: 'add' | 'subtract' | 'multiply' | 'divide',
  a: number,
  b: number
}
```

### 2. Text Processor Tool
Processes text with various operations:
```typescript
{
  text: string,
  operation: 'uppercase' | 'lowercase' | 'reverse' | 'word_count' | 'char_count'
}
```

### 3. Data Validator Tool
Validates data against common patterns:
```typescript
{
  data: string,
  type: 'email' | 'phone' | 'url' | 'ip' | 'uuid'
}
```

## 🤖 LangChain Agent Integration

The server includes a pre-configured LangChain agent that can use MCP tools:

```typescript
import { createLangChainAgent } from '@/agents/langchain-agent';

const agent = await createLangChainAgent({
  modelName: 'gpt-3.5-turbo',
  temperature: 0.7,
  maxTokens: 1000
});

const result = await agent.invoke({
  input: 'Calculate 15 * 23 and convert the result to uppercase'
});
```

## 🔄 LangGraph Application

The server includes a LangGraph application for complex, stateful workflows:

```typescript
import { LangGraphMCPApp } from '@/langraph/langraph-app';

const app = new LangGraphMCPApp();
const result = await app.processMessage(
  'Calculate 25 * 4 and validate if the result is a valid number'
);
```

## 📝 Adding Custom Tools

1. **Create a new tool** in `src/tools/`:
   ```typescript
   export const myCustomTool: MCPTool = {
     name: 'my_custom_tool',
     description: 'Description of what the tool does',
     inputSchema: {
       type: 'object',
       properties: {
         // Define your input schema
       },
       required: ['required_field']
     },
     execute: async (input) => {
       // Implement your tool logic
       return { success: true, data: result };
     }
   };
   ```

2. **Add it to the tools array** in `src/tools/index.ts`:
   ```typescript
   export const allTools: MCPTool[] = [
     calculatorTool,
     textProcessorTool,
     dataValidatorTool,
     myCustomTool  // Add your tool here
   ];
   ```

## 🧪 Testing

```bash
# Run the server and test with MCP client
npm run dev

# In another terminal, test the tools
# (You'll need an MCP client for this)
```

## 📚 API Reference

### MCP Server Methods

- `ListToolsRequestSchema`: Lists all available tools
- `CallToolRequestSchema`: Executes a specific tool

### LangChain Agent

- `createLangChainAgent(config)`: Creates a new LangChain agent
- `runAgentExample()`: Runs an example agent workflow

### LangGraph Application

- `LangGraphMCPApp`: Main application class
- `processMessage(message)`: Processes a message through the workflow
- `getGraph()`: Returns the compiled graph for inspection

## 🔍 Debugging

Enable debug logging by setting:
```env
LOG_LEVEL=debug
```

The server provides detailed logging for:
- Tool executions
- LangChain agent interactions
- LangGraph workflow steps
- Error handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
1. Check the [MCP Documentation](https://modelcontextprotocol.com/)
2. Review [LangChain.js Docs](https://js.langchain.com/)
3. Check [LangGraph.js Docs](https://langchain-ai.github.io/langgraph/)

## 🎯 Next Steps

- Add more example tools
- Implement custom LangGraph workflows
- Add unit tests
- Set up CI/CD pipeline
- Add Docker support
- Implement authentication
- Add monitoring and metrics
