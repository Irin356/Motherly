import { Router } from 'express';
import {
  AdvanceReferralInputSchema,
  CreateReferralInputSchema,
  ReferralRecordSchema,
} from '@motherly/shared';
import { z } from 'zod';
import type { IStorageContainer } from '../storage/interfaces.js';

export function createReferralsRouter(storage: IStorageContainer): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const caseId =
        typeof req.query.caseId === 'string' && req.query.caseId.trim()
          ? req.query.caseId.trim()
          : undefined;
      const list = await storage.referrals.listReferrals(caseId);
      res.json({
        total: list.length,
        referrals: z.array(ReferralRecordSchema).parse(list),
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:referralId', async (req, res, next) => {
    try {
      const found = await storage.referrals.getReferralById(req.params.referralId);
      if (!found) {
        res.status(404).json({
          error: 'Not Found',
          message: `Referral ${req.params.referralId} was not found.`,
        });
        return;
      }
      res.json(ReferralRecordSchema.parse(found));
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const input = CreateReferralInputSchema.parse(req.body);
      const existingCase = await storage.cases.getCaseById(input.caseId);
      if (!existingCase) {
        res.status(404).json({
          error: 'Not Found',
          message: `Case ${input.caseId} was not found.`,
        });
        return;
      }
      const created = await storage.referrals.createReferral(input);
      res.status(201).json(ReferralRecordSchema.parse(created));
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:referralId/advance', async (req, res, next) => {
    try {
      const input = AdvanceReferralInputSchema.parse(req.body);
      const updated = await storage.referrals.advanceReferral(
        req.params.referralId,
        input
      );
      if (!updated) {
        res.status(404).json({
          error: 'Not Found',
          message: `Referral ${req.params.referralId} was not found.`,
        });
        return;
      }
      res.json(ReferralRecordSchema.parse(updated));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
