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
        // Handle parameter mapping for specific tools
        let mappedInput = input;
        
        if (mcpTool.name === 'calculator' && input.operands && Array.isArray(input.operands)) {
          // Map operands array to a and b parameters
          mappedInput = {
            operation: input.operation,
            a: input.operands[0],
            b: input.operands[1]
          };
        }
        
        const result = await mcpTool.execute(mappedInput);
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
      
      // Check if there are tool calls to execute
      if (result.tool_calls && result.tool_calls.length > 0) {
        const toolResults = [];
        
        // Execute each tool call
        for (const toolCall of result.tool_calls) {
          const tool = langChainTools.find(t => t.name === toolCall.name);
          if (tool) {
            try {
              const toolResult = await tool.func(toolCall.args);
              toolResults.push({
                tool: toolCall.name,
                input: toolCall.args,
                output: toolResult
              });
            } catch (error) {
              toolResults.push({
                tool: toolCall.name,
                input: toolCall.args,
                error: error instanceof Error ? error.message : 'Unknown error'
              });
            }
          }
        }
        
        // Format the final response with tool results
        const output = `Tool execution results:\n${toolResults.map(r => 
          `- ${r.tool}: ${r.output || r.error}`
        ).join('\n')}\n\nBased on these results: ${result.content || 'Processing complete'}`;
        
        return {
          output,
          toolResults,
          intermediateSteps: toolResults
        };
      }
      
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
    maxTokens: DEFAULT_AGENT_CONFIG.MAX_TOKENS,
  });

  const result = await agent.invoke({
    input: 'Calculate 15 * 23 and then convert the result to uppercase text'
  });

  return result;
}
