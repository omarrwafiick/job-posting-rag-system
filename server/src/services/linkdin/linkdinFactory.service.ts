import { LoadDataServiceInterface } from "../../interfaces/loadData.interface";
import { ConstantsService } from "../constants.service";
import { LinkdinScrapeService } from "./linkdinScrape.service";

export class LinkdinFactoryService implements LoadDataServiceInterface {
  private readonly constants = ConstantsService.BRIGHTDATA.LOAD_DATA_TYPES;
  constructor(private linkdinScrapeService: LinkdinScrapeService) {
  }

  public async execute(type: string, input: any[]) {
    switch (type) {
      case this.constants.LINKDIN.SCRAPE_PROFILES_BY_URL:
        return this.linkdinScrapeService.scrapeProfilesByUrl(input);
      case this.constants.LINKDIN.SCRAPE_COMPANIES_BY_URL:
        return this.linkdinScrapeService.scrapeCompaniesByUrl(input);
      case this.constants.LINKDIN.DISCOVER_JOBS_BY_KEYWORD:
        return this.linkdinScrapeService.discoverJobsByKeyword(input);
      case this.constants.LINKDIN.DISCOVER_POSTS_BY_COMPANY_URL:
        return this.linkdinScrapeService.discoverPostsByCompanyUrl(input);
      case this.constants.LINKDIN.SCRAPE_PROFILES_BY_NAME:
        return this.linkdinScrapeService.scrapeProfilesByName(input);
      default:
        throw new Error(`Unsupported load data type: ${type}`);
    }
  }
}