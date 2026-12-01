import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { agentModel } from './models';

const agent = createReactAgent({
  llm: agentModel,
  tools: [],
}); 

export default agent;