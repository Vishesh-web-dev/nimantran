import type { AddressInfo } from 'node:net';
import { serve, type ServerType } from '@hono/node-server';
import type { ServerConfig } from '../config.js';
import { createDatabase, type Database } from '../db/client.js';
import { createApp } from '../http/app.js';
import { createStorage, type Storage } from '../storage/storage.js';

export interface LocalServer extends Database {
  server: ServerType;
  storage: Storage;
  url: string;
  close(): Promise<void>;
}

/** Runs the exact same app on plain Node. Used by `npm run dev` and the tests. */
export async function startLocalServer(config: ServerConfig, port = config.port): Promise<LocalServer> {
  const database = createDatabase(config.databaseUrl, config.dbPoolMax);
  const storage = createStorage(config.storage, config.publicApiUrl);
  const app = createApp({ db: database.db, config, storage });
  const server = await new Promise<ServerType>((resolve) => {
    const s = serve({ fetch: app.fetch, port }, () => resolve(s));
  });
  const address = server.address() as AddressInfo;
  return {
    ...database,
    server,
    storage,
    url: `http://localhost:${address.port}`,
    async close() {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      await database.pool.end();
    },
  };
}
