import { BrightDataService } from "./brightData.service";
import { ConstantsService } from "./constants.service";

export class LoadDataService {
  private readonly constants = new ConstantsService().BRIGHTDATA.LOAD_DATA_TYPES;
  constructor(private brightDataService: BrightDataService) {
  }

  public async loadData(type: string, input: any[], limitPerInput: number | null = null) {
    switch (type) {
      case this.constants.SCRAPE_PROFILES_BY_URL:
        return this.brightDataService.scrapeProfilesByUrl(input, limitPerInput);
      case this.constants.SCRAPE_COMPANIES_BY_URL:
        return this.brightDataService.scrapeCompaniesByUrl(input, limitPerInput);
      case this.constants.DISCOVER_JOBS_BY_KEYWORD:
        return this.brightDataService.discoverJobsByKeyword(input, limitPerInput);
      case this.constants.DISCOVER_POSTS_BY_COMPANY_URL:
        return this.brightDataService.discoverPostsByCompanyUrl(input, limitPerInput);
      case this.constants.SCRAPE_PROFILES_BY_NAME:
        return this.brightDataService.scrapeProfilesByName(input, limitPerInput);
      default:
        throw new Error(`Unsupported load data type: ${type}`);
    }
  }
}