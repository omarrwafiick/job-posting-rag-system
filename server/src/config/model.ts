import { ChatAnthropic } from '@langchain/anthropic';

const model = new ChatAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: 'claude-sonnet-4-5',
  temperature: 0.7,
  maxTokens: 1024,
});

export default model;