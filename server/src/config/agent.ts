import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { agentModel } from './models';
import { ObjectContainer } from './objectContainer';
import { ConstantsService } from '../services/constants.service';
import z from 'zod/v3';
import { tool } from '@langchain/core/tools';

const retrievalTool = tool(
  async (query: string) => {
    const vectorRepository = ObjectContainer.getObject(new ConstantsService().OBJECT_CONTAINER_KEYS.VECTOR_REPOSITORY) as any;
    const results = await vectorRepository.similaritySearch(query, 5, 0.7);
    return results.map((result: any) => result.pageContent).join('\n');
  },
  {
    name: 'retrieval',
    description: 'Retrieves relevant documents based on a query.',
    schema: z.object({
      query: z.string().describe('The query string to search for relevant documents.'),
    }),
  }
);

const tools = [retrievalTool];

const agent = createReactAgent({
  llm: agentModel,
  tools,
}); 

export default agent;