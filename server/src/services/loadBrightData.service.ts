import { LoadDataServiceInterface } from "../interfaces/loadData.interface";
import { BrightDataLinkdinScrapeService } from "./brightDataLinkdinScrape.service";
import { ConstantsService } from "./constants.service";

export class LoadBrightDataService implements LoadDataServiceInterface {
  private readonly constants = new ConstantsService().BRIGHTDATA.LOAD_DATA_TYPES;
  constructor(private brightDataService: BrightDataLinkdinScrapeService) {
  }

  public async execute(type: string, input: any[]) {
    switch (type) {
      case this.constants.SCRAPE_PROFILES_BY_URL:
        return this.brightDataService.scrapeProfilesByUrl(input);
      case this.constants.SCRAPE_COMPANIES_BY_URL:
        return this.brightDataService.scrapeCompaniesByUrl(input);
      case this.constants.DISCOVER_JOBS_BY_KEYWORD:
        return this.brightDataService.discoverJobsByKeyword(input);
      case this.constants.DISCOVER_POSTS_BY_COMPANY_URL:
        return this.brightDataService.discoverPostsByCompanyUrl(input);
      case this.constants.SCRAPE_PROFILES_BY_NAME:
        return this.brightDataService.scrapeProfilesByName(input);
      default:
        throw new Error(`Unsupported load data type: ${type}`);
    }
  }
}