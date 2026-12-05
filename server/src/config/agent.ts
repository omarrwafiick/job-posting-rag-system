import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { agentModel } from './models.js';
import { ObjectContainer } from './objectContainer.js';
import { ConstantsService } from '../services/constants.service.js';

const constants = ConstantsService.OBJECT_CONTAINER_KEYS;

const retrievalTool = tool(
  async ({ query }) => {
    const embeddingService = ObjectContainer.getObject(constants.EMBEDDING_SERVICE);
    const vectorRepository = ObjectContainer.getObject(constants.VECTOR_REPOSITORY);

    const queryEmbedding = await embeddingService.embedQuery(query);

    const results = await vectorRepository.similaritySearch(queryEmbedding, 5, 0.5);

    if (results.length === 0) {
      return 'No relevant LinkedIn records found in the database.';
    }

    return results
      .map(
        (result, i) =>
          `[Result ${i + 1}] (Source: ${result.metadata?.source || 'unknown'})\n${result.content}`
      )
      .join('\n\n---\n\n');
  },
  {
    name: 'retrieval',
    description:
      'Searches the LinkedIn knowledge base (profiles, companies, job postings, and company posts) to answer questions.',
    schema: z.object({
      query: z.string().describe('The search query to look up relevant LinkedIn records.'),
    }),
  }
);

const tools = [retrievalTool];

export const agent = createReactAgent({
  llm: agentModel,
  tools,
  prompt:
    'You are a helpful AI research assistant. Always use the retrieval tool to search the LinkedIn knowledge base before answering questions about people, companies, jobs, or posts. Cite source URLs when available, and clearly state if the database does not contain the answer.',
});

export default agent;
