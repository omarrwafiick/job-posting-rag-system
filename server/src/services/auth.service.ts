import { ConstantsService } from "./constants.service";
import { ObjectContainer } from "../config/runtime/objectContainer";
import { logger } from "../utils/logger.util";
import { maskSecret } from "../utils/mask.util";

const constants = ConstantsService;
export class AuthService{
    private readonly appTokenService = ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.APP_TOKEN_SERVICE);
    private readonly permissionsRepository = ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.PERMISSIONS_REPOSITORY);

    async generateToken(payload: any){
        const sessionId = crypto.randomUUID();
        
        const token = await this.appTokenService.generate({ ...payload, sessionId });

        logger.info(`Secret was generated with ID: ${sessionId} with token: ${maskSecret(token)}`);
        
        return { token, sessionId };
    }

    async addPermission(id: string, urls: string[]): Promise<boolean>{
        return await this.permissionsRepository.addPermission(id, urls);
    }

    async hasAccess(id: string, urls: string[]){
        return await this.permissionsRepository.hasPermission(id, urls);
    }
    
    async removeExpiredPermission(): Promise<boolean>{
        return await this.permissionsRepository.removeExpiredPermission();
    }
}