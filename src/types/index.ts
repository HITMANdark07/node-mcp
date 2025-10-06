export interface MCPTool {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
  execute: (input: any) => Promise<any>;
}

export interface MCPToolResult {
  success: boolean;
  data?: any;
  error?: string;
}

export interface LangChainAgentConfig {
  modelName: string;
  temperature: number;
  maxTokens?: number;
  tools?: MCPTool[];
}

export interface LangChainAgent {
  agent: any;
  tools: any[];
  invoke: (input: { input: string }) => Promise<{
    output: string;
    intermediateSteps: any[];
  }>;
}

export interface LangGraphState {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
  }>;
  context: Record<string, any>;
  metadata: Record<string, any>;
}

export interface ServerConfig {
  port: number;
  host: string;
  logLevel: string;
  environment: string;
}
