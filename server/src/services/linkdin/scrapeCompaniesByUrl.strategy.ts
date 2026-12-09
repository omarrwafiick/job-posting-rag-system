import { ScrapeResult, ScrapeServiceInterface } from "../../interfaces/scrapeService.interface";
import { BrightDataScrapeService } from "../brightDataScrape.service";

export class ScrapeCompaniesByUrlStrategy extends BrightDataScrapeService implements ScrapeServiceInterface {
  public async execute<TOutput>(input: String[]): Promise<ScrapeResult<TOutput>>{
    return await this.executeScrape({
      datasetId: constants.BRIGHTDATA.DATASET_IDS.LINKDIN.COMPANIES_BY_URL,
      input: input.map((url) => ({ url })),
      limitPerInput: this.dataSizeLimiter,
    });
  }
}