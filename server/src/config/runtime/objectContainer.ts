import { Document } from '@langchain/core/documents';
import { VectorRepository } from '../../repositories/vector.repository.js';
import { ConstantsService } from '../../services/constants.service.js';
import { EmbeddingService } from '../../services/embedding.service.js';
import { ExtractBrightDataTextService } from '../../services/extractBrightDataText.service.js';
import { IngestDataWorkflowService } from '../../services/ingestDataWorkflow.service.js';
import { TextSplitterService } from '../../services/textSplitter.service.js';
import { JWTService } from '../../services/jwt.service.js';
import { ScrapeCompaniesReviewsStrategy } from '../../services/glassdoor/ScrapeCompaniesReviewsService.js';
import { AuthService } from '../../services/auth.service.js';
import { ScrapeCompaniesByUrlStrategy } from '../../services/linkdin/scrapeCompaniesByUrl.strategy.js';
import { ScrapeJobsByKeywordStrategy } from '../../services/linkdin/scrapeJobsByKeyword.strategy.js';
import { ScrapePostsByCompanyUrlStrategy } from '../../services/linkdin/scrapePostsByCompanyUrl.strategy.js';
import { ScrapeProfilesByUrlStrategy } from '../../services/linkdin/scrapeProfilesByUrl.strategy.js';
import { PermissionsRepository } from '../../repositories/permissions.repository.js';

const KEYS = ConstantsService.OBJECT_CONTAINER_KEYS;

export interface ServiceRegistry {
  [KEYS.TEXT_SPLITTER_SERVICE]: TextSplitterService;
  [KEYS.EXTRACT_TEXT_SERVICE]: ExtractBrightDataTextService;
  [KEYS.EMBEDDING_SERVICE]: EmbeddingService;
  [KEYS.VECTOR_REPOSITORY]: VectorRepository;
  [KEYS.APP_TOKEN_SERVICE]: JWTService;
  [KEYS.AUTH_SERVICE]: AuthService;
  [KEYS.LINKDIN.SCRAPE_PROFILES_BY_URL_STRATEGY]: IngestDataWorkflowService<Document>;
  [KEYS.LINKDIN.SCRAPE_POSTS_BY_COMPANY_STRATEGY]: IngestDataWorkflowService<Document>;
  [KEYS.LINKDIN.SCRAPE_JOBS_BY_KEYWORD_STRATEGY]: IngestDataWorkflowService<Document>;
  [KEYS.LINKDIN.SCRAPE_COMPANIES_BY_URL_STRATEGY]: IngestDataWorkflowService<Document>;
  [KEYS.GLASSDOOR.SCRAPE_COMPANY_REVIEWS_STRATEGY]: IngestDataWorkflowService<Document>;
  [KEYS.PERMISSIONS_REPOSITORY]: PermissionsRepository
}

export type ContainerKey = keyof ServiceRegistry;

export class ObjectContainer {
  private static instances = new Map<ContainerKey, ServiceRegistry[ContainerKey]>();

  public static getObject<K extends ContainerKey>(key: K): ServiceRegistry[K] {
    if (this.instances.has(key)) {
      return this.instances.get(key) as ServiceRegistry[K];
    }

    const instance = this.createInstance(key);
    this.instances.set(key, instance);
    return instance;
  }

  private static createInstance<K extends ContainerKey>(key: K): ServiceRegistry[K] {
    switch (key) {
      case KEYS.GLASSDOOR.SCRAPE_COMPANY_REVIEWS_STRATEGY:
        return new IngestDataWorkflowService<Document>(
          new ScrapeCompaniesReviewsStrategy(),
          this.getObject(KEYS.TEXT_SPLITTER_SERVICE),
          this.getObject(KEYS.EXTRACT_TEXT_SERVICE),
          this.getObject(KEYS.EMBEDDING_SERVICE),
          this.getObject(KEYS.VECTOR_REPOSITORY)
        ) as ServiceRegistry[K];
      
      case KEYS.LINKDIN.SCRAPE_PROFILES_BY_URL_STRATEGY:
        return new IngestDataWorkflowService<Document>(
          new ScrapeProfilesByUrlStrategy(),
          this.getObject(KEYS.TEXT_SPLITTER_SERVICE),
          this.getObject(KEYS.EXTRACT_TEXT_SERVICE),
          this.getObject(KEYS.EMBEDDING_SERVICE),
          this.getObject(KEYS.VECTOR_REPOSITORY)
        ) as ServiceRegistry[K];

      case KEYS.LINKDIN.SCRAPE_POSTS_BY_COMPANY_STRATEGY:
        return new IngestDataWorkflowService<Document>(
          new ScrapePostsByCompanyUrlStrategy(),
          this.getObject(KEYS.TEXT_SPLITTER_SERVICE),
          this.getObject(KEYS.EXTRACT_TEXT_SERVICE),
          this.getObject(KEYS.EMBEDDING_SERVICE),
          this.getObject(KEYS.VECTOR_REPOSITORY)
        ) as ServiceRegistry[K];

      case KEYS.LINKDIN.SCRAPE_JOBS_BY_KEYWORD_STRATEGY:
        return new IngestDataWorkflowService<Document>(
          new ScrapeJobsByKeywordStrategy(),
          this.getObject(KEYS.TEXT_SPLITTER_SERVICE),
          this.getObject(KEYS.EXTRACT_TEXT_SERVICE),
          this.getObject(KEYS.EMBEDDING_SERVICE),
          this.getObject(KEYS.VECTOR_REPOSITORY)
        ) as ServiceRegistry[K];

      case KEYS.LINKDIN.SCRAPE_COMPANIES_BY_URL_STRATEGY:
        return new IngestDataWorkflowService<Document>(
          new ScrapeCompaniesByUrlStrategy(),
          this.getObject(KEYS.TEXT_SPLITTER_SERVICE),
          this.getObject(KEYS.EXTRACT_TEXT_SERVICE),
          this.getObject(KEYS.EMBEDDING_SERVICE),
          this.getObject(KEYS.VECTOR_REPOSITORY)
        ) as ServiceRegistry[K];

      case KEYS.TEXT_SPLITTER_SERVICE:
        return new TextSplitterService() as ServiceRegistry[K];

      case KEYS.EXTRACT_TEXT_SERVICE:
        return new ExtractBrightDataTextService() as ServiceRegistry[K];

      case KEYS.EMBEDDING_SERVICE:
        return new EmbeddingService() as ServiceRegistry[K];

      case KEYS.VECTOR_REPOSITORY:
        return new VectorRepository() as ServiceRegistry[K];

      case KEYS.PERMISSIONS_REPOSITORY:
        return new PermissionsRepository() as ServiceRegistry[K];

      case KEYS.APP_TOKEN_SERVICE:
        return new JWTService() as ServiceRegistry[K];

      case KEYS.AUTH_SERVICE:
        return new AuthService() as ServiceRegistry[K];
    
      default: {
        const exhaustiveCheck: never = key;
        throw new Error(`No object found for key: ${exhaustiveCheck}`);
      }
    }
  }
}
