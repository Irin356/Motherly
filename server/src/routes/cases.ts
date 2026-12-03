import { Router } from 'express';
import {
  CreateMaternalCaseInputSchema,
  MaternalCaseSchema,
  MaternalCasesListResponseSchema,
  MaternalCasesQuerySchema,
  UpdateMaternalCaseInputSchema,
} from '@motherly/shared';
import type { IStorageContainer } from '../storage/interfaces.js';

export function createCasesRouter(storage: IStorageContainer): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const query = MaternalCasesQuerySchema.parse(req.query);
      const cases = await storage.cases.listCases(query);
      const payload = MaternalCasesListResponseSchema.parse({
        total: cases.length,
        cases,
      });
      res.json(payload);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:caseId', async (req, res, next) => {
    try {
      const found = await storage.cases.getCaseById(req.params.caseId);
      if (!found) {
        res.status(404).json({
          error: 'Not Found',
          message: `Case ${req.params.caseId} was not found.`,
        });
        return;
      }
      res.json(MaternalCaseSchema.parse(found));
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const input = CreateMaternalCaseInputSchema.parse(req.body);
      const created = await storage.cases.createCase(input);
      res.status(201).json(MaternalCaseSchema.parse(created));
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:caseId', async (req, res, next) => {
    try {
      const input = UpdateMaternalCaseInputSchema.parse(req.body);
      const updated = await storage.cases.updateCase(req.params.caseId, input);
      if (!updated) {
        res.status(404).json({
          error: 'Not Found',
          message: `Case ${req.params.caseId} was not found.`,
        });
        return;
      }
      res.json(MaternalCaseSchema.parse(updated));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
