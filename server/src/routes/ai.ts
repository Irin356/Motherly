import { Router } from 'express';
import {
  AiExtractionResultSchema,
  ExtractSymptomsInputSchema,
} from '@motherly/shared';
import { extractSymptoms } from '../ai/extractor.js';
import type { AppConfig } from '../config/env.js';

export function createAiRouter(config: AppConfig): Router {
  const router = Router();

  router.post('/extract', async (req, res, next) => {
    try {
      const input = ExtractSymptomsInputSchema.parse(req.body);
      const extracted = await extractSymptoms(input, config);
      res.json(AiExtractionResultSchema.parse(extracted));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
