import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { agentModel } from './models.js';
import { ObjectContainer } from '../runtime/objectContainer.js';
import { ConstantsService } from '../../services/constants.service.js';
import { SYSTEM_PROMPT } from './agent.instructions.js';
import { retrievalTool } from './agent.tool.js';

const tools = [retrievalTool];

export const agent = createReactAgent({
  llm: agentModel,
  tools,
  prompt: SYSTEM_PROMPT
});

export default agent;
