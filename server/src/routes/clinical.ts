import { Router } from 'express';
import {
  ClinicalAssessmentRecordSchema,
  EvaluateDangerSignsInputSchema,
  SYMPTOM_CATALOG,
} from '@motherly/shared';
import { z } from 'zod';
import { evaluateDangerSigns } from '../clinical/engine.js';
import { CLINICAL_PROTOCOL_VERSION, CLINICAL_RULES } from '../clinical/rules.js';
import type { IStorageContainer } from '../storage/interfaces.js';

export function createClinicalRouter(storage: IStorageContainer): Router {
  const router = Router();

  router.get('/rules', (_req, res) => {
    res.json({
      protocolVersion: CLINICAL_PROTOCOL_VERSION,
      symptomCatalog: SYMPTOM_CATALOG,
      rules: CLINICAL_RULES,
    });
  });

  router.post('/evaluate', async (req, res, next) => {
    try {
      const input = EvaluateDangerSignsInputSchema.parse(req.body);

      if (input.caseId) {
        const existingCase = await storage.cases.getCaseById(input.caseId);
        if (!existingCase) {
          res.status(404).json({
            error: 'Not Found',
            message: `Case ${input.caseId} was not found.`,
          });
          return;
        }
      }

      const evaluation = evaluateDangerSigns(input);
      const saved = await storage.assessments.saveAssessment(input, evaluation);
      res.status(201).json(ClinicalAssessmentRecordSchema.parse(saved));
    } catch (error) {
      next(error);
    }
  });

  router.get('/assessments/:caseId', async (req, res, next) => {
    try {
      const assessments = await storage.assessments.listAssessmentsByCaseId(
        req.params.caseId
      );
      res.json({
        caseId: req.params.caseId,
        total: assessments.length,
        assessments: z.array(ClinicalAssessmentRecordSchema).parse(assessments),
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
