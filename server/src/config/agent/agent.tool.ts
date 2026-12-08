import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { ObjectContainer } from '../runtime/objectContainer.js';
import { ConstantsService } from '../../services/constants.service.js';

const constants = ConstantsService.OBJECT_CONTAINER_KEYS;

export const retrievalTool = tool(
  async ({ query }) => {
    const embeddingService = ObjectContainer.getObject(constants.EMBEDDING_SERVICE);
    const vectorRepository = ObjectContainer.getObject(constants.VECTOR_REPOSITORY);

    const queryEmbedding = await embeddingService.embedQuery(query);

    const results = await vectorRepository.similaritySearch(queryEmbedding, 5, 0.5);

    if (results.length === 0) {
      return 'No relevant records found in the database.';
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
      'Searches the knowledge base for relevant data to answer questions.',
    schema: z.object({
      query: z.string().describe('The search query to look up relevant data records.'),
    }),
  }
);