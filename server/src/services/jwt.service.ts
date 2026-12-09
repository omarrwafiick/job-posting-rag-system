import { AppTokenServiceInterface } from "../interfaces/appTokenService.interface";
import jwt, { SignOptions } from 'jsonwebtoken';

export class JWTService implements AppTokenServiceInterface{
    private readonly secret = process.env.JWT_SECRET!;
    generate(payload: any): string {
        const config = constants.APP_SECURITY_KEY_DETAILS;
        const algorithm = config.algorithm;
        const issuer = config.issuer;
        const audience = config.audience;
        const expiresIn = config.expiresInHours;
        return jwt.sign(payload, this.secret, {
            algorithm: algorithm as SignOptions['algorithm'],
            issuer,
            audience,
            expiresIn: expiresIn as SignOptions['expiresIn'],
        });
    }
}   