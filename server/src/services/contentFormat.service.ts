import { ConstantsService } from "./constants.service";

export class ContentFormatService {
    private readonly constants = new ConstantsService().FORMAT_TYPES;

    public formatRecordToText(type: string, item: Record<string, unknown>): string {
        switch (type) {
            case this.constants.LINKEDIN:
                return this.formatLinkedInRecord(item);
            default:
                throw new Error(`Unsupported content format type: ${type}`);
        }
    }

    private formatLinkedInRecord(item: Record<string, unknown>): string {
        if (typeof item.post_text === 'string') {
            return `Author/Company: ${item.user_id || item.company_name || 'Unknown'}\nPost: ${item.post_text}`;
        }

        if (typeof item.job_title === 'string') {
            return [
            `Job Title: ${item.job_title}`,
            `Company: ${item.company_name || 'N/A'}`,
            `Location: ${item.job_location || 'N/A'}`,
            `Description: ${item.job_summary || item.job_description_formatted || ''}`,
            ].join('\n');
        }

        const cleaned = Object.fromEntries(
            Object.entries(item).filter(([_, v]) => v !== null && v !== '')
        );
        return JSON.stringify(cleaned, null, 2);
    }
}