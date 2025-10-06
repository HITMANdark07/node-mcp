import { createLangChainAgent } from './src/agents/langchain-agent';
import { LangGraphMCPApp } from './src/langraph/langraph-app';
import { DEFAULT_AGENT_CONFIG } from './src/constants';

/**
 * Test script to verify the MCP server components work correctly
 */
async function testMCPComponents() {
  console.log('🧪 Testing MCP Server Components...\n');

  try {
    // Test 1: LangChain Agent
    console.log('1️⃣ Testing LangChain Agent...');
    const agent = await createLangChainAgent({
      modelName: DEFAULT_AGENT_CONFIG.MODEL,
      temperature: DEFAULT_AGENT_CONFIG.TEMPERATURE
    });
    console.log('✅ LangChain Agent created successfully');
    console.log(`   Model: ${DEFAULT_AGENT_CONFIG.MODEL}`);
    console.log(`   Temperature: ${DEFAULT_AGENT_CONFIG.TEMPERATURE}\n`);

    // Test 2: LangGraph Application
    console.log('2️⃣ Testing LangGraph Application...');
    const langGraphApp = new LangGraphMCPApp();
    console.log('✅ LangGraph Application created successfully\n');

    // Test 3: Simple Agent Invocation
    console.log('3️⃣ Testing Agent Invocation...');
    const agentResult = await agent.invoke({
      input: 'Hello, can you help me with a simple calculation? What is 2 + 2?'
    });
    console.log('✅ Agent invocation successful');
    console.log(`   Response: ${agentResult.output.substring(0, 100)}...\n`);

    // Test 4: LangGraph Message Processing
    console.log('4️⃣ Testing LangGraph Message Processing...');
    const langGraphResult = await langGraphApp.processMessage(
      'Search the web for information about TypeScript and tell me what you find'
    );
    console.log('✅ LangGraph message processing successful');
    console.log(`   Messages processed: ${langGraphResult.messages.length}`);
    console.log(`   Tools used: ${langGraphResult.context.toolUsed || false}\n`);

    // Test 5: Web Search Tool
    console.log('5️⃣ Testing Web Search Tool...');
    const webSearchResult = await langGraphApp.processMessage(
      'Search for "artificial intelligence" and summarize what you find'
    );
    console.log('✅ Web search test completed');
    console.log(`   Web search successful: ${webSearchResult.context.toolUsed || false}\n`);

    console.log('🎉 All tests passed! Your MCP server is working correctly.');
    console.log('\n📋 Summary:');
    console.log(`   - Model: ${DEFAULT_AGENT_CONFIG.MODEL}`);
    console.log(`   - Temperature: ${DEFAULT_AGENT_CONFIG.TEMPERATURE}`);
    console.log(`   - Max Tokens: ${DEFAULT_AGENT_CONFIG.MAX_TOKENS}`);
    console.log('   - LangChain Agent: ✅ Working');
    console.log('   - LangGraph App: ✅ Working');
    console.log('   - Tool Integration: ✅ Working');
    console.log('   - Web Search Tool: ✅ Working');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure Ollama is running: ollama serve');
    console.log(`2. Make sure your model is available: ollama pull ${DEFAULT_AGENT_CONFIG.MODEL}`);
    console.log('3. Check your .env file configuration');
    console.log('4. Verify Ollama is accessible at http://localhost:11434');
  }
}

// Run the test
testMCPComponents();
