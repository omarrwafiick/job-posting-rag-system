export class ConstantsService {
    public static readonly BRIGHTDATA = {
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
        DATASET_IDS: {
            PROFILES_BY_URL: 'gd_l1viktl72bvl7bjuj0',
            COMPANIES_BY_URL: 'gd_l1vikfnt1wgvvqz95w',
            JOBS_BY_KEYWORD: 'gd_lpfll7v5hcqtkxl6l',
            POSTS_BY_COMPANY_URL: 'gd_lyy3tktm25m4avu764',
            PROFILES_BY_NAME: 'gd_m8d03he47z8nwb5xc',
        },
        URLS:{
            LINKEDIN: 'https://www.linkedin.com',
        }
    } as const;
    public static readonly FORMAT_TYPES = {
        LINKEDIN: 'linkedin',
    } as const;
    public static readonly OBJECT_CONTAINER_KEYS = {
        INGEST_DATA_WORKFLOW_SERVICE: 'INGEST_DATA_WORKFLOW_SERVICE',
        LOAD_DATA_SERVICE: 'LOAD_DATA_SERVICE',
        TEXT_SPLITTER_SERVICE: 'TEXT_SPLITTER_SERVICE',
        EXTRACT_TEXT_SERVICE: 'EXTRACT_TEXT_SERVICE',
        EMBEDDING_SERVICE: 'EMBEDDING_SERVICE',
        VECTOR_REPOSITORY: 'VECTOR_REPOSITORY',
        BRIGHTDATA_SCRAPE_SERVICE: 'BRIGHTDATA_SCRAPE_SERVICE',
        APP_TOKEN_SERVICE: 'APP_TOKEN_SERVICE'
    } as const;
    public static readonly APP_SECURITY_KEY_DETAILS = {
        algorithm: process.env.JWT_ISSUER||'HS512',
        issuer: process.env.JWT_ISSUER||'default_issuer',
        audience: process.env.JWT_AUDIENCE||'default_audience',
        expiresIn: process.env.JWT_EXPIRES_IN||'1h',
    } as const;
}