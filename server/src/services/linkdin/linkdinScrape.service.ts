import { BrightDataScrapeService } from "../brightDataScrape.service";

export interface UrlInput {
  url: string;
}

export interface JobKeywordInput {
  location: string;
  keyword: string;
  country?: string;
  time_range?: string;
  company?: string;
  location_radius?: string;
}

export interface PersonSearchInput {
  url?: string;
  first_name: string;
  last_name: string;
}

export class LinkdinScrapeService extends BrightDataScrapeService {
  private readonly datasets = {
    profilesByUrl: this.constants.DATASET_IDS.LINKDIN.PROFILES_BY_URL,
    companiesByUrl: this.constants.DATASET_IDS.LINKDIN.COMPANIES_BY_URL,
    jobsByKeyword: this.constants.DATASET_IDS.LINKDIN.JOBS_BY_KEYWORD,
    postsByCompanyUrl: this.constants.DATASET_IDS.LINKDIN.POSTS_BY_COMPANY_URL,
    profilesByName: this.constants.DATASET_IDS.LINKDIN.PROFILES_BY_NAME,
  } as const;

  public async scrapeProfilesByUrl<T>(
    urls: string[],
    limitPerInput: number = 20
  ) {
    return this.executeScrape<T>({
      datasetId: this.datasets.profilesByUrl,
      input: urls.map((url) => ({ url })),
      limitPerInput,
    });
  }

  public async scrapeCompaniesByUrl<T>(
    urls: string[],
    limitPerInput: number = 20
  ) {
    return this.executeScrape<T>({
      datasetId: this.datasets.companiesByUrl,
      input: urls.map((url) => ({ url })),
      limitPerInput,
    });
  }

  public async discoverJobsByKeyword<T>(
    queries: JobKeywordInput[],
    limitPerInput: number = 20
  ) {
    const formattedInput = queries.map((q) => ({
      location: q.location,
      keyword: q.keyword,
      country: q.country ?? '',
      time_range: q.time_range ?? '',
      company: q.company ?? '',
      location_radius: q.location_radius ?? '',
    }));

    return this.executeScrape<T>({
      datasetId: this.datasets.jobsByKeyword,
      input: formattedInput,
      limitPerInput,
      type: 'discover_new',
      discoverBy: 'keyword',
    });
  }

  public async discoverPostsByCompanyUrl<T>(
    urls: string[],
    limitPerInput: number = 20
  ) {
    return this.executeScrape<T>({
      datasetId: this.datasets.postsByCompanyUrl,
      input: urls.map((url) => ({ url })),
      limitPerInput,
      type: 'discover_new',
      discoverBy: 'company_url',
    });
  }

  public async scrapeProfilesByName<T>(
    people: PersonSearchInput[],
    limitPerInput: number = 20
  ) {
    const formattedInput = people.map((person) => ({
      url: person.url ?? this.constants.LINKDIN_DEATAILS.PROFILE_URLS[0],
      first_name: person.first_name,
      last_name: person.last_name,
    }));

    return this.executeScrape<T>({
      datasetId: this.datasets.profilesByName,
      input: formattedInput,
      limitPerInput,
    });
  }
  
  protected optionsFilter(options: any, queryParams: URLSearchParams): void {
    if (options.type) {
      queryParams.set('type', options.type);
    }
    if (options.discoverBy) {
      queryParams.set('discover_by', options.discoverBy);
    }
  }
}