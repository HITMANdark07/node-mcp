/**
 * Configuration constants for the MCP LangChain LangGraph Server
 */

// Ollama Configuration
export const OLLAMA_CONFIG = {
  BASE_URL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  MODEL: process.env.OLLAMA_MODEL || 'gpt-oss:20b',
  TEMPERATURE: parseFloat(process.env.OLLAMA_TEMPERATURE || '0.7'),
  MAX_TOKENS: parseInt(process.env.OLLAMA_MAX_TOKENS || '1000'),
} as const;

// Available Models
export const AVAILABLE_MODELS = {
  GPT_OSS: 'gpt-oss:20b',
  LLAMA3_2: 'llama3.2',
  LLAMA3_1: 'llama3.1',
  LLAMA2: 'llama2',
  MISTRAL: 'mistral',
  CODESTRAL: 'codestral',
  QWEN2: 'qwen2',
  GEMMA: 'gemma',
  DOLPHIN: 'dolphin-mistral',
} as const;

// Server Configuration
export const SERVER_CONFIG = {
  PORT: parseInt(process.env.MCP_SERVER_PORT || '3000'),
  HOST: process.env.MCP_SERVER_HOST || 'localhost',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  ENVIRONMENT: process.env.NODE_ENV || 'development',
} as const;

// LangChain Configuration
export const LANGCHAIN_CONFIG = {
  TRACING_V2: process.env.LANGCHAIN_TRACING_V2 === 'true',
  PROJECT: process.env.LANGCHAIN_PROJECT || 'mcp-langchain-server',
} as const;

// LangGraph Configuration
export const LANGRAPH_CONFIG = {
  STATE_STORE: process.env.LANGRAPH_STATE_STORE || 'memory',
  DEBUG: process.env.LANGRAPH_DEBUG === 'true',
} as const;

// Default Agent Configuration
export const DEFAULT_AGENT_CONFIG = {
  MODEL: OLLAMA_CONFIG.MODEL,
  TEMPERATURE: OLLAMA_CONFIG.TEMPERATURE,
  MAX_TOKENS: OLLAMA_CONFIG.MAX_TOKENS,
} as const;

// Tool Configuration
export const TOOL_CONFIG = {
  MAX_ITERATIONS: 10,
  VERBOSE: true,
  RETURN_INTERMEDIATE_STEPS: true,
} as const;
