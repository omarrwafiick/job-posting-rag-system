import { EmbeddingsInterface } from '@langchain/core/embeddings';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatOllama, OllamaEmbeddings } from '@langchain/ollama';

const agentModel: BaseChatModel = new ChatOllama({
  model: 'qwen2.5:0.5b',
  baseUrl: process.env.OLLAMA_BASE_URL,
  temperature: 0.7,
  numPredict: 1024,
});

const embeddingModel: EmbeddingsInterface = new OllamaEmbeddings({
  model: 'nomic-embed-text',
  baseUrl: process.env.OLLAMA_BASE_URL,
});

export { agentModel, embeddingModel };
