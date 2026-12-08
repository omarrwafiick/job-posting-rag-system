import { LoadDataServiceInterface } from "../../interfaces/loadData.interface";
import { ConstantsService } from "../constants.service";
import { GlassdoorScrapeService } from "./glassdoorScrape.service";

export class GlassdoorFactoryService implements LoadDataServiceInterface {
  private readonly constants = ConstantsService.BRIGHTDATA.LOAD_DATA_TYPES;
  constructor(private glassdoorScrapeService: GlassdoorScrapeService) {
  }

  public async execute(type: string, input: any[]) {
    switch (type) {
      case this.constants.GLASSDOOR.COMPANIES_REVIEW:
        return this.glassdoorScrapeService.scrapeCompaniesReviews(input);
      default:
        throw new Error(`Unsupported load data type: ${type}`);
    }
  }
}