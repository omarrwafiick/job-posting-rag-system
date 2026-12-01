import { createReactAgent } from '@langchain/langgraph/prebuilt';
import model from './model';

const agent = createReactAgent({
  llm: model,
  tools: [],
}); 

export default agent;