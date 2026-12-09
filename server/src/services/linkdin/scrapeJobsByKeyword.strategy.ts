import { ScrapeResult, ScrapeServiceInterface } from "../../interfaces/scrapeService.interface";
import { BrightDataScrapeService } from "../brightDataScrape.service";

export interface JobKeywordInput {
  location: string;
  keyword: string;
  country?: string;
  time_range?: string;
  company?: string;
  location_radius?: string;
}

export class ScrapeJobsByKeywordStrategy extends BrightDataScrapeService implements ScrapeServiceInterface {
  public async execute<TOutput>(input: JobKeywordInput[]): Promise<ScrapeResult<TOutput>>{
    return await this.executeScrape({
      datasetId:  constants.BRIGHTDATA.DATASET_IDS.LINKDIN.JOBS_BY_KEYWORD,
      input: this.formatInput(input),
      limitPerInput: this.dataSizeLimiter,
      type: 'discover_new',
      discoverBy: 'keyword',
    });
  }

  private formatInput(input: any[]): JobKeywordInput[]{
    return input.map((q) => ({
      location: q.location,
      keyword: q.keyword,
      country: q.country ?? '',
      time_range: q.time_range ?? '',
      company: q.company ?? '',
      location_radius: q.location_radius ?? '',
    }));
  }
}