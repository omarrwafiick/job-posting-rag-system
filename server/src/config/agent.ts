import { ChatAnthropic } from '@langchain/anthropic';
import { createReactAgent } from '@langchain/langgraph/prebuilt';

const model = new ChatAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: 'claude-sonnet-4-5',
  temperature: 0.7,
  maxTokens: 1024,
});

const agent = createReactAgent({
  llm: model,
  tools: [],
}); 

export default agent;