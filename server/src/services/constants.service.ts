import { getJwtAlgorithm } from "../utils/jwt.util";

export class ConstantsService {
    public static readonly BRIGHTDATA = {
        LOAD_DATA_TYPES: {
            LINKDIN: {
                SCRAPE_PROFILES_BY_URL: 'SCRAPE_PROFILES_BY_URL',
                SCRAPE_COMPANIES_BY_URL: 'SCRAPE_COMPANIES_BY_URL',
                DISCOVER_JOBS_BY_KEYWORD: 'DISCOVER_JOBS_BY_KEYWORD',
                DISCOVER_POSTS_BY_COMPANY_URL: 'DISCOVER_POSTS_BY_COMPANY_URL',
                SCRAPE_PROFILES_BY_NAME: 'SCRAPE_PROFILES_BY_NAME',
            },
            GLASSDOOR: {
                COMPANIES_REVIEW: 'COMPANIES_REVIEW',
            }
        },
        CONFIG: {
            API_KEY: process.env.BRIGHTDATA_API_KEY || '',
            BASE_URL: process.env.BRIGHTDATA_BASE_URL || 'https://api.brightdata.com/datasets/v3/scrape',
        },
        DATASET_IDS: {
            LINKDIN:{
                PROFILES_BY_URL: 'gd_l1viktl72bvl7bjuj0',
                COMPANIES_BY_URL: 'gd_l1vikfnt1wgvvqz95w',
                JOBS_BY_KEYWORD: 'gd_lpfll7v5hcqtkxl6l',
                POSTS_BY_COMPANY_URL: 'gd_lyy3tktm25m4avu764',
                PROFILES_BY_NAME: 'gd_m8d03he47z8nwb5xc',
            },
            GLASSDOOR: {
                GLASSDOOR_COMPANY_REVIEWS: 'gd_l7j1po0921hbu0ri1z'
            }
        },
        LINKDIN_DEATAILS: { 
            COMPANY_URLS: [
                'https://www.linkedin.com/company/microsoft/',
                'https://www.linkedin.com/company/google/',
                'https://www.linkedin.com/company/amazon/',
                'https://www.linkedin.com/company/stripe/',
                'https://www.linkedin.com/company/github/',
                'https://www.linkedin.com/company/nvidia/',
            ],
            PROFILE_URLS: [            
                'https://www.linkedin.com/in/alexxubyte',
                'https://www.linkedin.com/in/hnaser',
                'https://www.linkedin.com/in/milan-jovanovic',
                'https://www.linkedin.com/in/anton-martyniuk',
                'https://www.linkedin.com/in/simonwillison',
                'https://www.linkedin.com/in/nana-janashia',
                'https://www.linkedin.com/in/kunal-kushwaha',
                'https://www.linkedin.com/in/abhishek-veeramalla-77b33996',
                'https://www.linkedin.com/in/Ryanlpeterman',
                'https://www.linkedin.com/in/sahnlam',
            ],
            PROFILE_NAMES: [
                { first_name: 'Martin', last_name: 'Fowler' },
                { first_name: 'Robert', last_name: 'C. Martin' },
                { first_name: 'Kent', last_name: 'Beck' },
                { first_name: 'Martin', last_name: 'Kleppmann' },
                { first_name: 'Andrew', last_name: 'Ng' },
                { first_name: 'Jeff', last_name: 'Dean' },
                { first_name: 'Linus', last_name: 'Torvalds' },
                { first_name: 'Brendan', last_name: 'Eich' },
                { first_name: 'Guido', last_name: 'van Rossum' },
                { first_name: 'Ryan', last_name: 'Dahl' },
            ],
            JOB_SEARCH: [
                {
                    location: 'Cairo',
                    keyword: 'Node.js Developer',
                    country: 'Egypt',
                    time_range: 'Past 24 hours',
                },
                {
                    location: 'Remote',
                    keyword: 'Full Stack Developer',
                    country: 'Worldwide',
                    time_range: 'Past 24 hours',
                },
            ],
        },
        GLASSDOOR_DETAILS: {
            INGEST_DATA: {
                url: 'https://www.glassdoor.com/Reviews/Thermo-Fisher-Scientific-Reviews-E658.htm',
                days: 10,
            },
        }
    } as const;
    public static readonly FORMAT_TYPES = {
        LINKEDIN: 'linkedin',
    } as const;
    public static readonly OBJECT_CONTAINER_KEYS = {
        INGEST_GLASSDOOR_DATA_WORKFLOW_SERVICE: 'INGEST_GLASSDOOR_DATA_WORKFLOW_SERVICE',
        INGEST_LINKDIN_DATA_WORKFLOW_SERVICE: 'INGEST_LINKDIN_DATA_WORKFLOW_SERVICE',
        LINKDIN: {
            SCRAPE_PROFILES_BY_URL_STRATEGY: 'SCRAPE_PROFILES_BY_URL_STRATEGY',
            SCRAPE_COMPANIES_BY_URL_STRATEGY: 'SCRAPE_COMPANIES_BY_URL_STRATEGY',
            SCRAPE_JOBS_BY_KEYWORD_STRATEGY: 'SCRAPE_JOBS_BY_KEYWORD_STRATEGY',
            SCRAPE_POSTS_BY_COMPANY_STRATEGY: 'SCRAPE_POSTS_BY_COMPANY_STRATEGY',
        },
        GLASSDOOR: {
            SCRAPE_COMPANY_REVIEWS_STRATEGY: 'SCRAPE_COMPANY_REVIEWS_STRATEGY',
        },
        TEXT_SPLITTER_SERVICE: 'TEXT_SPLITTER_SERVICE',
        EXTRACT_TEXT_SERVICE: 'EXTRACT_TEXT_SERVICE',
        EMBEDDING_SERVICE: 'EMBEDDING_SERVICE',
        VECTOR_REPOSITORY: 'VECTOR_REPOSITORY',
        PERMISSIONS_REPOSITORY: 'PERMISSIONS_REPOSITORY',
        BRIGHTDATA_LINKDIN_SCRAPE_SERVICE: 'BRIGHTDATA_LINKDIN_SCRAPE_SERVICE',
        BRIGHTDATA_GLASSDOOR_SCRAPE_SERVICE: 'BRIGHTDATA_GLASSDOOR_SCRAPE_SERVICE',
        APP_TOKEN_SERVICE: 'APP_TOKEN_SERVICE',
        AUTH_SERVICE: 'AUTH_SERVICE',
    } as const;
    public static readonly APP_SECURITY_KEY_DETAILS = {
        algorithm: getJwtAlgorithm(process.env.JWT_ALGORITHM),
        issuer: process.env.JWT_ISSUER||'default_issuer',
        audience: process.env.JWT_AUDIENCE||'default_audience',
        //both expiresInHours and expiresInSeconds must be i sync now both are expires in one hour
        expiresInHours: '1h',
        expiresInSeconds:  60 * 60,
        keyName: "SECRET"
    } as const;
    public static readonly APP_ROUTES ={
        AUTH: {
            MAIN: '/auth',
        },
        CHAT: {
            MAIN: '/chat',
        }
    } as const;
    public static readonly USER_ALLOWED_ROUTES = [
        this.APP_ROUTES.CHAT.MAIN
    ] as const;
}
