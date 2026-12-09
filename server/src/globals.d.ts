import { ConstantsService } from './services/constants.service';

declare global {
  var constants: typeof ConstantsService;
}

export {};