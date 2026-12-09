
import { ChatOllama, OllamaEmbeddings } from '@langchain/ollama';

const agentModel = new ChatOllama({
  model: 'llama3.1:8b',
  baseUrl: process.env.OLLAMA_BASE_URL,
  temperature: 0.7,
  numPredict: 1024,
});

const embeddingModel = new OllamaEmbeddings({
  model: 'nomic-embed-text',
  baseUrl: process.env.OLLAMA_BASE_URL,
});

export { agentModel, embeddingModel };
