export interface ServerConfig {
  databaseUrl: string;
  dbPoolMax: number;
  port: number;
  /** Browser origins allowed by CORS. Empty = none. */
  allowedOrigins: string[];
  /** Public base URL of this API (used for local-disk media URLs). */
  publicApiUrl: string;
  storage: StorageConfig;
  rateLimit: boolean;
}

export type StorageConfig =
  | {
      driver: 's3';
      bucket: string;
      endpoint: string;
      region: string;
      accessKeyId: string;
      secretAccessKey: string;
    }
  | { driver: 'local'; dir: string; bucket: string };

function int(value: string | undefined, fallback: number): number {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function loadConfig(env: Record<string, string | undefined> = process.env): ServerConfig {
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Locally: copy apps/server/.env.example to apps/server/.env.');
  }
  const port = int(env.PORT, 8788);
  const bucket = env.MEDIA_BUCKET || 'media';
  const storage: StorageConfig =
    env.AWS_ENDPOINT_URL_S3 && env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
      ? {
          driver: 's3',
          bucket,
          endpoint: env.AWS_ENDPOINT_URL_S3.replace(/\/+$/, ''),
          region: env.AWS_REGION || 'us-east-1',
          accessKeyId: env.AWS_ACCESS_KEY_ID,
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        }
      : { driver: 'local', dir: env.LOCAL_UPLOAD_DIR || '.uploads', bucket };
  return {
    databaseUrl,
    dbPoolMax: int(env.DB_POOL_MAX, 5),
    port,
    allowedOrigins: (env.ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean),
    publicApiUrl: (env.PUBLIC_API_URL || `http://localhost:${port}`).replace(/\/+$/, ''),
    storage,
    rateLimit: env.RATE_LIMIT !== 'off',
  };
}
