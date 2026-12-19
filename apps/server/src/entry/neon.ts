import { attachDatabasePool } from '@neon/functions';
import { loadConfig } from '../config.js';
import { createDatabase } from '../db/client.js';
import { createApp } from '../http/app.js';
import { createStorage } from '../storage/storage.js';

/**
 * Neon Functions entry point (deployed by `neon deploy`, see /neon.ts).
 *
 * Module scope runs once per isolate: one pg pool. Neon injects DATABASE_URL
 * and, because neon.ts declares a bucket, the AWS_* storage credentials.
 */
const config = loadConfig(process.env);
const { db, pool } = createDatabase(config.databaseUrl, config.dbPoolMax);
// Without an error listener, an idle connection dropped by scale-to-zero would crash the isolate.
attachDatabasePool(pool);

export default createApp({ db, config, storage: createStorage(config.storage, config.publicApiUrl) });
