import agent from "../config/agent/agent";
import { logger } from "../utils/logger.util";

export class RetrieveGenerateService{
    async execute(query: string): Promise<any> {
        const queryId = crypto.randomUUID();

        logger.info(`Executing a query: ${query} with id: ${queryId}`);

        logger.info(`Executing retrieve and generate workflow for query with id: ${queryId}`);

        const result = await agent.invoke({
            messages: [{ role: "user", content: query }],
        });

        const finalResult = result.messages[result.messages.length - 1].content;

        logger.info(`Retrieve and generate workflow completed for query with id: ${queryId}`);        
        
        return typeof finalResult === "string"
            ? finalResult
            : JSON.stringify(finalResult);
    }
}