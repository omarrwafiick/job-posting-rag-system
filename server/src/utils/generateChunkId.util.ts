import { createHash } from 'node:crypto';

export function generateChunkId(
  sourceUrl: string,
  chunkIndex: number
): string {
  return createHash('sha256')
    .update(`${sourceUrl}:${chunkIndex}`)
    .digest('hex');
}