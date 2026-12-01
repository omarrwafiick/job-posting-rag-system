export class ConstantsService {
    public BRIGHTDATA = {
        LOAD_DATA_TYPES: {
            SCRAPE_PROFILES_BY_URL: 'SCRAPE_PROFILES_BY_URL',
            SCRAPE_COMPANIES_BY_URL: 'SCRAPE_COMPANIES_BY_URL',
            DISCOVER_JOBS_BY_KEYWORD: 'DISCOVER_JOBS_BY_KEYWORD',
            DISCOVER_POSTS_BY_COMPANY_URL: 'DISCOVER_POSTS_BY_COMPANY_URL',
            SCRAPE_PROFILES_BY_NAME: 'SCRAPE_PROFILES_BY_NAME',
        },
        CONFIG: {
            API_KEY: process.env.BRIGHTDATA_API_KEY || '',
            BASE_URL: process.env.BRIGHTDATA_BASE_URL || 'https://api.brightdata.com/datasets/v3/scrape',
        },
    }
    public FORMAT_TYPES = {
        LINKEDIN: 'linkedin',
    }
}