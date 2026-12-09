import { AppJob } from './index.js';
import { ObjectContainer } from '../config/runtime/objectContainer.js';
import { ConstantsService } from '../services/constants.service.js';
import { runWithPgLock } from '../utils/cronLock.util.js';

const constants = ConstantsService;

export const expirePermissionsCronJob: AppJob = {
  name: 'Expire Old Permissions',
  schedule: '0 * * * *',
  task: () =>
    runWithPgLock(1005, 'Expire Old Permissions', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.AUTH_SERVICE
      ).removeExpiredPermission();
    }),
};

export const permissionsCronJob = [
  expirePermissionsCronJob
]