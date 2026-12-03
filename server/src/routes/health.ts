import { Router } from 'express';
import { HealthResponseSchema } from '@motherly/shared';
import type { AppConfig } from '../config/env.js';
import type { IStorageContainer } from '../storage/interfaces.js';

export function createHealthRouter(
  config: AppConfig,
  storage: IStorageContainer
): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const payload = HealthResponseSchema.parse({
      status: 'ok',
      service: 'motherly-api',
      version: '0.1.0',
      aiProviderMode: config.AI_PROVIDER_MODE,
      storageBackend: storage.backendName,
      timestamp: new Date().toISOString(),
    });
    res.json(payload);
  });

  return router;
}
