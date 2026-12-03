import { Router } from 'express';
import {
  CompleteFollowUpInputSchema,
  CreateFollowUpInputSchema,
  FollowUpRecordSchema,
} from '@motherly/shared';
import { z } from 'zod';
import type { IStorageContainer } from '../storage/interfaces.js';

export function createFollowUpsRouter(storage: IStorageContainer): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const caseId =
        typeof req.query.caseId === 'string' && req.query.caseId.trim()
          ? req.query.caseId.trim()
          : undefined;
      const list = await storage.followUps.listFollowUps(caseId);
      res.json({
        total: list.length,
        followUps: z.array(FollowUpRecordSchema).parse(list),
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const input = CreateFollowUpInputSchema.parse(req.body);
      const existingCase = await storage.cases.getCaseById(input.caseId);
      if (!existingCase) {
        res.status(404).json({
          error: 'Not Found',
          message: `Case ${input.caseId} was not found.`,
        });
        return;
      }
      const created = await storage.followUps.createFollowUp(input);
      res.status(201).json(FollowUpRecordSchema.parse(created));
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:followUpId/complete', async (req, res, next) => {
    try {
      const input = CompleteFollowUpInputSchema.parse(req.body);
      const updated = await storage.followUps.completeFollowUp(
        req.params.followUpId,
        input
      );
      if (!updated) {
        res.status(404).json({
          error: 'Not Found',
          message: `Follow-up ${req.params.followUpId} was not found.`,
        });
        return;
      }
      res.json(FollowUpRecordSchema.parse(updated));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
