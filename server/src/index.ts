import { createApp, createSqliteStorageContainer } from './app.js';
import { loadConfig } from './config/env.js';

async function main() {
  const config = loadConfig();
  const storage = await createSqliteStorageContainer(config.DATABASE_PATH);
  const app = createApp(config, storage);

  app.listen(config.PORT, () => {
    console.log(
      `MOTHERLY API server listening on http://localhost:${config.PORT} (Storage: ${storage.backendName}, AI mode: ${config.AI_PROVIDER_MODE})`
    );
  });
}

main().catch((err) => {
  console.error('Failed to start MOTHERLY API server:', err);
  process.exit(1);
});
