import { ScrapeResult } from "../interfaces/scrapeService.interface";
import { ConstantsService } from "./constants.service";

export abstract class BrightDataScrapeService {
  protected readonly constants = ConstantsService.BRIGHTDATA;
  protected readonly dataSizeLimiter = 20;
  private readonly apiKey: string | undefined = process.env.BRIGHTDATA_API_KEY;
  private readonly baseUrl = this.constants.CONFIG.BASE_URL;

  constructor() {
    if (!this.apiKey) {
      throw new Error('BRIGHTDATA_API_KEY is missing in environment variables');
    }
  }

  protected async executeScrape<T>(
    options: any
  ): Promise<ScrapeResult<T>> {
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

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(
        `Bright Data API error (${response.status}): ${responseText}`
      );
    }

    const contentType = response.headers.get('content-type') ?? '';

    const parsed = contentType.includes('jsonl')
      ? responseText
          .split(/\r?\n/)
          .filter((line) => line.trim())
          .map((line) => JSON.parse(line))
      : JSON.parse(responseText);

    if (
      !Array.isArray(parsed) &&
      parsed.snapshot_id
    ) {
      return {
        status: 'pending',
        snapshotId: parsed.snapshot_id,
      };
    }

    return {
      status: 'completed',
      data: Array.isArray(parsed) ? parsed : [parsed],
    };
  }

  private optionsFilter(options: any, queryParams: URLSearchParams): void{
    if (options.type) {
      queryParams.set('type', options.type);
    }
    if (options.discoverBy) {
      queryParams.set('discover_by', options.discoverBy);
    }
  }
}