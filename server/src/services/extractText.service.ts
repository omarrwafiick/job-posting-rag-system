import { ConstantsService } from "./constants.service";

export class ExtractTextService {
    private readonly constants = new ConstantsService().FORMAT_TYPES;

    public extractText(type: string, item: Record<string, unknown>): string {
        switch (type) {
            case this.constants.LINKEDIN:
                return this.formatLinkedInRecord(item);
            default:
                throw new Error(`Unsupported content format type: ${type}`);
        }
    }

    public extractMetadata(
        item: Record<string, any>,
        workflowType: string
    ): Record<string, unknown> {
        return {
        source: item.url || item.input?.url || 'brightdata',
        workflowType,
        entityName: item.name || item.job_title || item.company_name || 'unknown',
        scrapedAt: new Date().toISOString(),
        };
    }

    private formatLinkedInRecord(item: Record<string, unknown>): string {
       if (typeof item.post_text === 'string') {
            return `Author: ${item.user_id || item.company_name || 'Unknown'}\nDate: ${item.date_posted || 'N/A'}\nContent: ${item.post_text}`;
        }

        if (typeof item.job_title === 'string') {
            return [
                `Job Title: ${item.job_title}`,
                `Company: ${item.company_name || 'N/A'}`,
                `Location: ${item.job_location || 'N/A'}`,
                `Summary: ${item.job_summary || item.job_description_formatted || ''}`,
            ].join('\n');
        }

        const cleanRecord = Object.fromEntries(
            Object.entries(item).filter(
                ([_, value]) => value !== null && value !== ''
            )
        );
        return JSON.stringify(cleanRecord, null, 2);
    }
}