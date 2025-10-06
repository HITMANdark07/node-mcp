import { ChatOllama } from '@langchain/ollama';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { z } from 'zod';
import { MCPTool, LangChainAgentConfig } from '@/types';
import { allTools } from '@/tools';
import { OLLAMA_CONFIG, DEFAULT_AGENT_CONFIG } from '@/constants';

/**
 * Converts MCP tools to LangChain tools
 */
function convertMCPToolsToLangChain(mcpTools: MCPTool[]): any[] {
  return mcpTools.map((mcpTool: MCPTool) => {
    return {
      name: mcpTool.name,
      description: mcpTool.description,
      schema: z.object(mcpTool.inputSchema['properties'] as any).required(),
      func: async (input: any) => {
        const result = await mcpTool.execute(input);
        if (result.success) {
          return JSON.stringify(result.data);
        } else {
          throw new Error(result.error || 'Tool execution failed');
        }
      }
    };
  });
}

/**
 * Creates a LangChain agent with MCP tools using Ollama
 */
export async function createLangChainAgent(config: LangChainAgentConfig) {
  // Initialize the Ollama language model
  const llmConfig: any = {
    model: config.modelName || DEFAULT_AGENT_CONFIG.MODEL,
    baseUrl: OLLAMA_CONFIG.BASE_URL,
    temperature: config.temperature || DEFAULT_AGENT_CONFIG.TEMPERATURE,
  };
  
  if (config.maxTokens) {
    llmConfig.maxTokens = config.maxTokens;
  }

  const llm = new ChatOllama(llmConfig);

  // Convert MCP tools to LangChain tools
  const langChainTools = convertMCPToolsToLangChain(config.tools || allTools);

  // Create the prompt template
  const prompt = ChatPromptTemplate.fromMessages([
    ['system', `You are a helpful AI assistant with access to various tools.
You can use these tools to help users with their requests.
Always explain what you're doing and provide clear results.

Available tools:
${langChainTools.map(tool => `- ${tool.name}: ${tool.description}`).join('\n')}

When using tools, be thorough and provide detailed explanations of the results.`],
    ['human', '{input}'],
    ['placeholder', '{agent_scratchpad}']
  ]);

  // Create a simple agent using Ollama
  const agent = prompt.pipe(llm);

  return {
    agent,
    tools: langChainTools,
    invoke: async (input: { input: string }) => {
      const result = await agent.invoke({ input: input.input });
      return {
        output: typeof result.content === 'string' ? result.content : JSON.stringify(result.content),
        intermediateSteps: []
      };
    }
  };
}

/**
 * Example usage of the LangChain agent
 */
export async function runAgentExample() {
  const agent = await createLangChainAgent({
    modelName: DEFAULT_AGENT_CONFIG.MODEL,
    temperature: DEFAULT_AGENT_CONFIG.TEMPERATURE,
    maxTokens: DEFAULT_AGENT_CONFIG.MAX_TOKENS
  });

  const result = await agent.invoke({
    input: 'Calculate 15 * 23 and then convert the result to uppercase text'
  });

  return result;
}
