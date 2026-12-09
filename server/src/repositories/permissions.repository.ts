import { eq, gt, lt, and, arrayOverlaps } from 'drizzle-orm';
import { db } from '../config/database/db.js';
import { permissions } from '../models/permissions.model.js';
import { ConstantsService } from '../services/constants.service.js';

const constants = ConstantsService;

export class PermissionsRepository{
  public async addPermission(
    id: string,
    urls: string[]
  ): Promise<boolean> {
    const expiresAt = new Date(
      Date.now() +
        constants.APP_SECURITY_KEY_DETAILS.expiresInSeconds * 1000
    );

    const result = await db
      .insert(permissions)
      .values({ id, urls, expiresAt })
      .onConflictDoUpdate({
        target: permissions.id,
        set: { urls, expiresAt },
      })
      .returning({ id: permissions.id });

    return result.length > 0;
  }

  public async hasPermission(
    id: string,
    urls: string[]
  ): Promise<boolean> {
    if (urls.length === 0) return false;

    const result = await db
      .select({ id: permissions.id })
      .from(permissions)
      .where(
        and(
          eq(permissions.id, id),
          arrayOverlaps(permissions.urls, urls),
          gt(permissions.expiresAt, new Date())
        )
      )
      .limit(1);

    return result.length > 0;
  }
    
  public async removeExpiredPermission(): Promise<boolean> {
    const result = await db
      .delete(permissions)
      .where(lt(permissions.expiresAt, new Date()))
      .returning({ id: permissions.id });

    return result.length > 0;
  }
}
