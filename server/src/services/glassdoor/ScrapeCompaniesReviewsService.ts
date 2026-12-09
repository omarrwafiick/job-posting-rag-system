import { ScrapeResult, ScrapeServiceInterface } from "../../interfaces/scrapeService.interface";
import { BrightDataScrapeService } from "../brightDataScrape.service";

export interface CompanyReviewInput {
  url: string;
  days?: number;
}

export class ScrapeCompaniesReviewsStrategy extends BrightDataScrapeService implements ScrapeServiceInterface {
  public async execute<TOutput>(input: CompanyReviewInput[]): Promise<ScrapeResult<TOutput>>{
    return await this.executeScrape({
      datasetId: constants.BRIGHTDATA.DATASET_IDS.GLASSDOOR.GLASSDOOR_COMPANY_REVIEWS,
      input: this.formatInput(input),
      limitPerInput: this.dataSizeLimiter,
    });
  }

  private formatInput(input: CompanyReviewInput[]){
    return input.map((company) => ({
      url: company.url,
      days: company.days ?? 10,
    }));
  }
}

