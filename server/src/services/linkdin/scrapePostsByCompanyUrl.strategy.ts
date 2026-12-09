import { ScrapeResult, ScrapeServiceInterface } from "../../interfaces/scrapeService.interface";
import { BrightDataScrapeService } from "../brightDataScrape.service";

export class ScrapePostsByCompanyUrlStrategy extends BrightDataScrapeService implements ScrapeServiceInterface {
  public async execute<TOutput>(input: String[]): Promise<ScrapeResult<TOutput>>{
    return await this.executeScrape({
      datasetId: constants.BRIGHTDATA.DATASET_IDS.LINKDIN.POSTS_BY_COMPANY_URL,
      input: input.map((url) => ({ url })),
      limitPerInput: this.dataSizeLimiter,
      type: 'discover_new',
      discoverBy: 'company_url',
    });
  }
}