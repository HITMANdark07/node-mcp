import { ChatOllama } from '@langchain/ollama';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { LangGraphState } from '@/types';
import { createLangChainAgent } from '@/agents/langchain-agent';
import { OLLAMA_CONFIG, DEFAULT_AGENT_CONFIG } from '@/constants';

/**
 * Simplified LangGraph application with MCP tools integration
 */
export class LangGraphMCPApp {
  private llm: ChatOllama;

  constructor() {
    this.llm = new ChatOllama({
      model: OLLAMA_CONFIG.MODEL,
      baseUrl: OLLAMA_CONFIG.BASE_URL,
      temperature: OLLAMA_CONFIG.TEMPERATURE,
    });
  }

  /**
   * Analyze if the request requires tools
   */
  private async analyzeRequest(userInput: string): Promise<boolean> {
    const prompt = ChatPromptTemplate.fromMessages([
      ['system', `Analyze the user's request and determine if it requires tool usage.
Consider if the request involves:
- Mathematical calculations
- Text processing
- Data validation
- Any other operations that might benefit from tools

Respond with "USE_TOOLS" if tools are needed, or "DIRECT_RESPONSE" if not.`],
      ['human', '{input}']
    ]);

    const response = await this.llm.invoke(
      await prompt.formatMessages({ input: userInput })
    );

    return (response.content as string).includes('USE_TOOLS');
  }

  /**
   * Process request with tools using LangChain agent
   */
  private async processWithTools(userInput: string): Promise<string> {
    try {
      const agent = await createLangChainAgent({
        modelName: DEFAULT_AGENT_CONFIG.MODEL,
        temperature: DEFAULT_AGENT_CONFIG.TEMPERATURE
      });

      const result = await agent.invoke({
        input: userInput
      });

      return typeof result.output === 'string' ? result.output : JSON.stringify(result.output);
    } catch (error) {
      return `Error processing with tools: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  /**
   * Generate a direct response without tools
   */
  private async generateDirectResponse(userInput: string): Promise<string> {
    const prompt = ChatPromptTemplate.fromMessages([
      ['system', `Generate a helpful and comprehensive response to the user's request.
Provide a direct helpful response without using any tools.`],
      ['human', '{input}']
    ]);

    const response = await this.llm.invoke(
      await prompt.formatMessages({ input: userInput })
    );

    return response.content as string;
  }

  /**
   * Process a user message through the workflow
   */
  async processMessage(userInput: string): Promise<LangGraphState> {
    const startTime = new Date().toISOString();
    
    try {
      // Analyze if tools are needed
      const requiresTools = await this.analyzeRequest(userInput);
      
      let response: string;
      let toolUsed = false;

      if (requiresTools) {
        // Process with tools
        response = await this.processWithTools(userInput);
        toolUsed = true;
      } else {
        // Generate direct response
        response = await this.generateDirectResponse(userInput);
      }

      const result: LangGraphState = {
        messages: [
          {
            role: 'user',
            content: userInput,
            timestamp: new Date()
          },
          {
            role: 'assistant',
            content: response,
            timestamp: new Date()
          }
        ],
        context: {
          requiresTools,
          toolUsed
        },
        metadata: {
          startedAt: startTime,
          completedAt: new Date().toISOString(),
          totalMessages: 2,
          toolsUsed: toolUsed
        }
      };

      return result;
    } catch (error) {
      const errorMessage = `Error processing message: ${error instanceof Error ? error.message : 'Unknown error'}`;
      
      return {
        messages: [
          {
            role: 'user',
            content: userInput,
            timestamp: new Date()
          },
          {
            role: 'assistant',
            content: errorMessage,
            timestamp: new Date()
          }
        ],
        context: {
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        metadata: {
          startedAt: startTime,
          completedAt: new Date().toISOString(),
          totalMessages: 2,
          toolsUsed: false,
          error: true
        }
      };
    }
  }

  /**
   * Get the LLM instance for external use
   */
  getLLM() {
    return this.llm;
  }
}

/**
 * Example usage of the LangGraph MCP application
 */
export async function runLangGraphExample() {
  const app = new LangGraphMCPApp();
  
  const result = await app.processMessage(
    'Calculate 25 * 4 and then validate if the result is a valid number'
  );
  
  return result;
}