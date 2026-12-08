import { Document } from '@langchain/core/documents';
import { VectorRepository } from '../../repositories/vector.repository.js';
import { ConstantsService } from '../../services/constants.service.js';
import { EmbeddingService } from '../../services/embedding.service.js';
import { ExtractBrightDataTextService } from '../../services/extractBrightDataText.service.js';
import { IngestDataWorkflowService } from '../../services/ingestDataWorkflow.service.js';
import { LinkdinFactoryService } from '../../services/linkdin/linkdinFactory.service.js';
import { TextSplitterService } from '../../services/textSplitter.service.js';
import { LinkdinScrapeService } from '../../services/linkdin/linkdinScrape.service.js';
import { JWTService } from '../../services/jwt.service.js';
import { GlassdoorScrapeService } from '../../services/glassdoor/glassdoorScrape.service.js';
import { GlassdoorFactoryService } from '../../services/glassdoor/glassdoorFactory.service.js';
import { AuthService } from '../../services/auth.service.js';

const KEYS = ConstantsService.OBJECT_CONTAINER_KEYS;

export interface ServiceRegistry {
  [KEYS.INGEST_LINKDIN_DATA_WORKFLOW_SERVICE]: IngestDataWorkflowService<Document>;
  [KEYS.INGEST_GLASSDOOR_DATA_WORKFLOW_SERVICE]: IngestDataWorkflowService<Document>;
  [KEYS.LOAD_LINKDIN_DATA_SERVICE]: LinkdinFactoryService;
  [KEYS.LOAD_GLASSDOOR_DATA_SERVICE]: GlassdoorFactoryService;
  [KEYS.TEXT_SPLITTER_SERVICE]: TextSplitterService;
  [KEYS.EXTRACT_TEXT_SERVICE]: ExtractBrightDataTextService;
  [KEYS.EMBEDDING_SERVICE]: EmbeddingService;
  [KEYS.VECTOR_REPOSITORY]: VectorRepository;
  [KEYS.BRIGHTDATA_LINKDIN_SCRAPE_SERVICE]: LinkdinScrapeService;
  [KEYS.BRIGHTDATA_GLASSDOOR_SCRAPE_SERVICE]: GlassdoorScrapeService;
  [KEYS.APP_TOKEN_SERVICE]: JWTService;
  [KEYS.AUTH_SERVICE]: AuthService;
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
      case KEYS.INGEST_GLASSDOOR_DATA_WORKFLOW_SERVICE:
        return new IngestDataWorkflowService<Document>(
          this.getObject(KEYS.LOAD_GLASSDOOR_DATA_SERVICE),
          this.getObject(KEYS.TEXT_SPLITTER_SERVICE),
          this.getObject(KEYS.EXTRACT_TEXT_SERVICE),
          this.getObject(KEYS.EMBEDDING_SERVICE),
          this.getObject(KEYS.VECTOR_REPOSITORY)
        ) as ServiceRegistry[K];
      
      case KEYS.INGEST_LINKDIN_DATA_WORKFLOW_SERVICE:
        return new IngestDataWorkflowService<Document>(
          this.getObject(KEYS.LOAD_LINKDIN_DATA_SERVICE),
          this.getObject(KEYS.TEXT_SPLITTER_SERVICE),
          this.getObject(KEYS.EXTRACT_TEXT_SERVICE),
          this.getObject(KEYS.EMBEDDING_SERVICE),
          this.getObject(KEYS.VECTOR_REPOSITORY)
        ) as ServiceRegistry[K];

      case KEYS.LOAD_LINKDIN_DATA_SERVICE:
        return new LinkdinFactoryService(
            this.getObject(KEYS.BRIGHTDATA_LINKDIN_SCRAPE_SERVICE)
        ) as ServiceRegistry[K];

      case KEYS.LOAD_GLASSDOOR_DATA_SERVICE:
        return new GlassdoorFactoryService(
            this.getObject(KEYS.BRIGHTDATA_GLASSDOOR_SCRAPE_SERVICE)
        ) as ServiceRegistry[K];

      case KEYS.TEXT_SPLITTER_SERVICE:
        return new TextSplitterService() as ServiceRegistry[K];

      case KEYS.EXTRACT_TEXT_SERVICE:
        return new ExtractBrightDataTextService() as ServiceRegistry[K];

      case KEYS.EMBEDDING_SERVICE:
        return new EmbeddingService() as ServiceRegistry[K];

      case KEYS.VECTOR_REPOSITORY:
        return new VectorRepository() as ServiceRegistry[K];

      case KEYS.BRIGHTDATA_LINKDIN_SCRAPE_SERVICE:
        return new LinkdinScrapeService() as ServiceRegistry[K];
        
      case KEYS.BRIGHTDATA_GLASSDOOR_SCRAPE_SERVICE:
        return new GlassdoorScrapeService() as ServiceRegistry[K];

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
