import cors from 'cors';
import express, { type Express } from 'express';
import type { AppConfig } from './config/env.js';
import { createDatabase } from './db/client.js';
import { seedSyntheticCases } from './db/seed.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAiRouter } from './routes/ai.js';
import { createCasesRouter } from './routes/cases.js';
import { createClinicalRouter } from './routes/clinical.js';
import { createDashboardRouter } from './routes/dashboard.js';
import { createFollowUpsRouter } from './routes/followups.js';
import { createHealthRouter } from './routes/health.js';
import { createReferralsRouter } from './routes/referrals.js';
import { createResearchRouter } from './routes/research.js';
import type { IStorageContainer } from './storage/interfaces.js';
import {
  SqliteClinicalAssessmentRepository,
  SqliteDashboardRepository,
  SqliteFollowUpRepository,
  SqliteMaternalCaseRepository,
  SqliteReferralRepository,
} from './storage/sqliteRepositories.js';

export async function createSqliteStorageContainer(
  databasePath: string
): Promise<IStorageContainer> {
  const { db, sqlite } = createDatabase(databasePath);
  await seedSyntheticCases(db);

  return {
    backendName: 'sqlite-drizzle',
    dashboard: new SqliteDashboardRepository(db),
    cases: new SqliteMaternalCaseRepository(db),
    assessments: new SqliteClinicalAssessmentRepository(db),
    referrals: new SqliteReferralRepository(db),
    followUps: new SqliteFollowUpRepository(db),
    close: () => sqlite.close(),
  };
}

export function createApp(config: AppConfig, storage: IStorageContainer): Express {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', createHealthRouter(config, storage));
  app.use('/api/dashboard', createDashboardRouter(storage));
  app.use('/api/cases', createCasesRouter(storage));
  app.use('/api/clinical', createClinicalRouter(storage));
  app.use('/api/ai', createAiRouter(config));
  app.use('/api/referrals', createReferralsRouter(storage));
  app.use('/api/followups', createFollowUpsRouter(storage));
  app.use('/api/research', createResearchRouter(config));

  app.use('/api/*', notFoundHandler);
  app.use(errorHandler);

  return app;
}
