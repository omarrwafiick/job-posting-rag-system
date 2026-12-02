import agent from "../config/agent";
import { logger } from "../utils/logger.util";

export class RetrieveGenerateService<T> {
    async execute(query: string): Promise<any> {
        logger.info(`Executing retrieve and generate workflow for query: ${query}`);

        const result = await agent.invoke({
            messages: [{ role: "user", content: query }],
        });

        const finalResult = result.messages[result.messages.length - 1].content;

        logger.info(`Retrieve and generate workflow completed for query: ${query}`, { finalResult });
        
        return finalResult;
    }
}