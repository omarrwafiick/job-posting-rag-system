import { LoadDataService } from "./loadData.service";

export class WorkflowService {
  constructor(private loadDataService: LoadDataService) {}

  public async executeWorkflow(
    workflowType: string,
    input: any[],
    limitPerInput: number | null = null
  ) {
    const data = await this.loadDataService.loadData(workflowType, input, limitPerInput);
    
  }
}