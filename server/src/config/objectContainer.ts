import { VectorRepository } from "../repositories/vector.repository";
import { ConstantsService } from "../services/constants.service";
import { EmbeddingService } from "../services/embedding.service";
import { ExtractBrightDataTextService } from "../services/extractBrightDataText.service";
import { IngestDataWorkflowService } from "../services/ingestDataWorkflow.service";
import { LoadBrightDataService } from "../services/LoadBrightData.service";
import { TextSplitterService } from "../services/textSplitter.service";
import { Document } from "@langchain/core/documents";

export class ObjectContainer {
    private static constansService = new ConstantsService().OBJECT_CONTAINER_KEYS;
    public static getObject(key: string): any {
        switch(key){
            case this.constansService.INGEST_DATA_WORKFLOW_SERVICE:
                return new IngestDataWorkflowService<Document>(
                    this.getObject(this.constansService.LOAD_DATA_SERVICE),
                    this.getObject(this.constansService.TEXT_SPLITTER_SERVICE),
                    this.getObject(this.constansService.EXTRACT_TEXT_SERVICE),
                    this.getObject(this.constansService.EMBEDDING_SERVICE),
                    this.getObject(this.constansService.VECTOR_REPOSITORY)
                );
            case this.constansService.LOAD_DATA_SERVICE:
                return new LoadBrightDataService(this.getObject(this.constansService.EXTRACT_TEXT_SERVICE));
            case this.constansService.TEXT_SPLITTER_SERVICE:
                return new TextSplitterService();
            case this.constansService.EXTRACT_TEXT_SERVICE:
                return new ExtractBrightDataTextService();
            case this.constansService.EMBEDDING_SERVICE:
                return new EmbeddingService();
            case this.constansService.VECTOR_REPOSITORY :
                return new VectorRepository();
            default:
                throw new Error(`No object found for key: ${key}`);
        }
    }
}