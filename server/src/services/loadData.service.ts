import { BrightDataService } from "./brightData.service";

enum LoadDataType {
  SCRAPE_PROFILES_BY_URL = 'scrapeProfilesByUrl',
  SCRAPE_COMPANIES_BY_URL = 'scrapeCompaniesByUrl',
  DISCOVER_JOBS_BY_KEYWORD = 'discoverJobsByKeyword',
  DISCOVER_POSTS_BY_COMPANY_URL = 'discoverPostsByCompanyUrl',
  SCRAPE_PROFILES_BY_NAME = 'scrapeProfilesByName',
}

export class LoadDataService {
  constructor(private brightDataService: BrightDataService) {
  }

  public async loadData(type: LoadDataType, input: any[], limitPerInput: number | null = null) {
    switch (type) {
      case LoadDataType.SCRAPE_PROFILES_BY_URL:
        return this.brightDataService.scrapeProfilesByUrl(input, limitPerInput);
      case LoadDataType.SCRAPE_COMPANIES_BY_URL:
        return this.brightDataService.scrapeCompaniesByUrl(input, limitPerInput);
      case LoadDataType.DISCOVER_JOBS_BY_KEYWORD:
        return this.brightDataService.discoverJobsByKeyword(input, limitPerInput);
      case LoadDataType.DISCOVER_POSTS_BY_COMPANY_URL:
        return this.brightDataService.discoverPostsByCompanyUrl(input, limitPerInput);
      case LoadDataType.SCRAPE_PROFILES_BY_NAME:
        return this.brightDataService.scrapeProfilesByName(input, limitPerInput);
      default:
        throw new Error(`Unsupported load data type: ${type}`);
    }
  }
}