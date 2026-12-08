
import { BrightDataScrapeService } from "../brightDataScrape.service";

export interface CompanyReviewInput {
  url: string;
  days?: number;
}

export class GlassdoorScrapeService extends BrightDataScrapeService {
  private readonly datasets = {
    companiesReviews: this.constants.DATASET_IDS.GLASSDOOR.GLASSDOOR_COMPANY_REVIEWS,
  } as const;

  public async scrapeCompaniesReviews<T>(
    companies: CompanyReviewInput[],
    limitPerInput: number = 20
  ) {
    const formattedInput = companies.map((company) => ({
      url: company.url,
      days: company.days ?? 10,
    }));

    return this.executeScrape<T>({
      datasetId: this.datasets.companiesReviews,
      input: formattedInput,
      limitPerInput,
    });
  }

  protected optionsFilter(options: any, queryParams: URLSearchParams): void {
    // No additional query parameters required.
  }
}
