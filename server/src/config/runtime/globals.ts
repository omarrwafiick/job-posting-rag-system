import { ConstantsService } from '../../services/constants.service';
import { logger } from '../../utils/logger.util';

globalThis.constants = ConstantsService;

logger.info(`Global constants initialized: ${!!globalThis.constants}` );