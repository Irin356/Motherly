import { Router } from 'express';
import { BenchmarkReportSchema } from '@motherly/shared';
import type { AppConfig } from '../config/env.js';
import { runBenchmarkEvaluation } from '../research/evaluator.js';

export function createResearchRouter(config: AppConfig): Router {
  const router = Router();

  router.get('/benchmark', async (_req, res, next) => {
    try {
      const report = await runBenchmarkEvaluation(config);
      res.json(BenchmarkReportSchema.parse(report));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
