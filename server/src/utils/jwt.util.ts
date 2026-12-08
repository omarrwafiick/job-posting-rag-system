type JwtAlgorithm = 'HS256' | 'HS384' | 'HS512';

export function getJwtAlgorithm(value: string | undefined): JwtAlgorithm {
    const algorithm = value || 'HS512';
    switch (algorithm) {
        case 'HS256':
        case 'HS384':
        case 'HS512':
            return algorithm;
        default:
            throw new Error('JWT_ALGORITHM must be HS256, HS384, or HS512');
    }
}