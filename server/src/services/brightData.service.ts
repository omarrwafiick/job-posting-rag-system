import { ConstantsService } from "./constants.service";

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

interface ScrapeOptions {
  datasetId: string;
  input: unknown[];
  limitPerInput?: number | null;
  type?: string;
  discoverBy?: string;
}

export class BrightDataService {
  private readonly constants = new ConstantsService().BRIGHTDATA;
  private readonly apiKey: string | undefined = process.env.BRIGHTDATA_API_KEY;
  private readonly baseUrl = this.constants.CONFIG.BASE_URL;

  private readonly datasets = {
    profilesByUrl: 'gd_l1viktl72bvl7bjuj0',
    companiesByUrl: 'gd_l1vikfnt1wgvvqz95w',
    jobsByKeyword: 'gd_lpfll7v5hcqtkxl6l',
    postsByCompanyUrl: 'gd_lyy3tktm25m4avu764',
    profilesByName: 'gd_m8d03he47z8nwb5xc',
  } as const;

  constructor() {
    if (!this.apiKey) {
      throw new Error('BRIGHTDATA_API_KEY is missing in environment variables');
    }
  }

  private async executeScrape<T = Record<string, unknown>>(
    options: ScrapeOptions
  ): Promise<T[]> {
    const queryParams = new URLSearchParams({
      dataset_id: options.datasetId,
      notify: 'false',
      include_errors: 'true',
    });

    if (options.type) {
      queryParams.set('type', options.type);
    }
    if (options.discoverBy) {
      queryParams.set('discover_by', options.discoverBy);
    }

    const response = await fetch(`${this.baseUrl}?${queryParams.toString()}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: options.input,
        limit_per_input: options.limitPerInput ?? null,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Bright Data API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [data];
  }

  public async scrapeProfilesByUrl(
    urls: string[],
    limitPerInput: number | null = null
  ) {
    return this.executeScrape({
      datasetId: this.datasets.profilesByUrl,
      input: urls.map((url) => ({ url })),
      limitPerInput,
    });
  }

  public async scrapeCompaniesByUrl(
    urls: string[],
    limitPerInput: number | null = null
  ) {
    return this.executeScrape({
      datasetId: this.datasets.companiesByUrl,
      input: urls.map((url) => ({ url })),
      limitPerInput,
    });
  }

  public async discoverJobsByKeyword(
    queries: JobKeywordInput[],
    limitPerInput: number | null = null
  ) {
    const formattedInput = queries.map((q) => ({
      location: q.location,
      keyword: q.keyword,
      country: q.country ?? '',
      time_range: q.time_range ?? '',
      company: q.company ?? '',
      location_radius: q.location_radius ?? '',
    }));

    return this.executeScrape({
      datasetId: this.datasets.jobsByKeyword,
      input: formattedInput,
      limitPerInput,
      type: 'discover_new',
      discoverBy: 'keyword',
    });
  }

  public async discoverPostsByCompanyUrl(
    urls: string[],
    limitPerInput: number | null = null
  ) {
    return this.executeScrape({
      datasetId: this.datasets.postsByCompanyUrl,
      input: urls.map((url) => ({ url })),
      limitPerInput,
      type: 'discover_new',
      discoverBy: 'company_url',
    });
  }

  public async scrapeProfilesByName(
    people: PersonSearchInput[],
    limitPerInput: number | null = null
  ) {
    const formattedInput = people.map((person) => ({
      url: person.url ?? 'https://www.linkedin.com',
      first_name: person.first_name,
      last_name: person.last_name,
    }));

    return this.executeScrape({
      datasetId: this.datasets.profilesByName,
      input: formattedInput,
      limitPerInput,
    });
  }
}

export const brightDataService = new BrightDataService();