import { AppTokenService } from "../interfaces/appTokenService.interface";
import jwt from 'jsonwebtoken';

export class JWTService implements AppTokenService{
    private readonly secret = process.env.JWT_SECRET!;
    generate(payload: any, details: any): string {
        const algorithm = details.algorithm;
        const issuer = details.issuer;
        const audience = details.audience;
        const expiresIn = details.expiresAt;
        if(algorithm && issuer && audience && expiresIn){
            return jwt.sign(payload, this.secret, {
                algorithm,
                issuer,
                audience,
                expiresIn,
            });
        }
        throw new Error("Server can't genrate secret currently please try again later");
    }
}   