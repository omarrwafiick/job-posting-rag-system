import { ScrapeResult, ScrapeServiceInterface } from "../../interfaces/scrapeService.interface";
import { ConstantsService } from "../constants.service";
import { GlassdoorScrapeService } from "./glassdoorScrape.service";

export class GlassdoorFactoryService implements ScrapeServiceInterface {
  private readonly constants = ConstantsService.BRIGHTDATA.LOAD_DATA_TYPES;
  constructor(private glassdoorScrapeService: GlassdoorScrapeService) {
  }

  public async execute<T = Record<string, unknown>>(type: string, input: any[]): Promise<ScrapeResult<T>> {
    switch (type) {
      case this.constants.GLASSDOOR.COMPANIES_REVIEW:
        return this.glassdoorScrapeService.scrapeCompaniesReviews<T>(input);
      default:
        throw new Error(`Unsupported load data type: ${type}`);
    }
  }
}