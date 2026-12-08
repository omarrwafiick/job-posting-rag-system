import { ConstantsService } from "./constants.service";
import { ObjectContainer } from "../config/runtime/objectContainer";
import { AppTokenServiceInterface } from "../interfaces/appTokenService.interface"
import { logger } from "../utils/logger.util";
import { maskSecret } from "../utils/mask.util";

const constants = ConstantsService;
export class AuthService{
    private readonly appTokenService: AppTokenServiceInterface = ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.APP_TOKEN_SERVICE);

    async generateToken(payload: any){
        const sessionId = crypto.randomUUID();
        
        const token = await this.appTokenService.generate({ ...payload, sessionId });

        logger.info(`Secret was generated with ID: ${sessionId} with token: ${maskSecret(token)}`);
        
        return token;
    }
}