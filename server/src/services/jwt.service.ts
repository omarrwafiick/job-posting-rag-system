import { AppTokenServiceInterface } from "../interfaces/appTokenService.interface";
import jwt, { SignOptions } from 'jsonwebtoken';
import { ConstantsService } from "./constants.service";

export class JWTService implements AppTokenServiceInterface{
    private readonly secret = process.env.JWT_SECRET!;
    generate(payload: any): string {
        const constants = ConstantsService.APP_SECURITY_KEY_DETAILS;
        const algorithm = constants.algorithm;
        const issuer = constants.issuer;
        const audience = constants.audience;
        const expiresIn = constants.expiresInHours;
        return jwt.sign(payload, this.secret, {
            algorithm: algorithm as SignOptions['algorithm'],
            issuer,
            audience,
            expiresIn: expiresIn as SignOptions['expiresIn'],
        });
    }
}   