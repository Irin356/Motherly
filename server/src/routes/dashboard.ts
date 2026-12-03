import { Router } from 'express';
import { DashboardQuerySchema, DashboardResponseSchema } from '@motherly/shared';
import type { IStorageContainer } from '../storage/interfaces.js';

export function createDashboardRouter(storage: IStorageContainer): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const query = DashboardQuerySchema.parse(req.query);
      const summary = await storage.dashboard.getDashboardSummary(query.stage);
      const validated = DashboardResponseSchema.parse(summary);
      res.json(validated);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
