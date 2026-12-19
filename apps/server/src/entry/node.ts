import { loadConfig } from '../config.js';
import { loadEnv } from '../env.js';
import { startLocalServer } from './local.js';

loadEnv();
const config = loadConfig();
const server = await startLocalServer(config);
console.log(`Nimantran API listening on ${server.url}`);
console.log(`Storage: ${server.storage.driver}   CORS: ${config.allowedOrigins.join(', ') || '(none)'}`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void server.close().finally(() => process.exit(0));
  });
}
