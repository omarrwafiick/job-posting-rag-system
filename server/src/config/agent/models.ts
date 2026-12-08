import { ChatAnthropic } from '@langchain/anthropic';
import { OllamaEmbeddings } from '@langchain/ollama';

if(process.env.ANTHROPIC_API_KEY === undefined) {
  throw new Error('Missing ANTHROPIC_API_KEY environment variable');
}

if(process.env.OPENAI_API_KEY === undefined) {
  throw new Error('Missing OPENAI_API_KEY environment variable');
}

const agentModel = new ChatAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  model: 'claude-sonnet-4-5',
  temperature: 0.7,
  maxTokens: 1024,
});

const embeddingModel = new OllamaEmbeddings({
  model: 'nomic-embed-text',
  baseUrl: process.env.OLLAMA_BASE_URL,
});

export { agentModel, embeddingModel };