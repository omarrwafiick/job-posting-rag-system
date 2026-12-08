import { ConstantsService } from "./constants.service";

export abstract class BrightDataScrapeService {
  protected readonly constants = ConstantsService.BRIGHTDATA;
  private readonly apiKey: string | undefined = process.env.BRIGHTDATA_API_KEY;
  private readonly baseUrl = this.constants.CONFIG.BASE_URL;

  constructor() {
    if (!this.apiKey) {
      throw new Error('BRIGHTDATA_API_KEY is missing in environment variables');
    }
  }

  protected async executeScrape<T = Record<string, unknown>>(
    options: any
  ): Promise<T[]> {
    const queryParams = new URLSearchParams({
      dataset_id: options.datasetId,
      notify: 'false',
      include_errors: 'true',
    });

    this.optionsFilter(options, queryParams);

    const response = await fetch(`${this.baseUrl}?${queryParams.toString()}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: options.input,
        limit_per_input: options.limitPerInput ?? 20,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Bright Data API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [data];
  }

  protected abstract optionsFilter(options: any, queryParams: URLSearchParams): void;
}