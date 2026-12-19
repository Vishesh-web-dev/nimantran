import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, normalize, resolve } from 'node:path';
import { AwsClient } from 'aws4fetch';
import type { StorageConfig } from '../config.js';

export interface PresignedPost {
  url: string;
  fields: Record<string, string>;
}

export interface Storage {
  readonly driver: 's3' | 'local';
  /** A browser-side multipart POST that can upload exactly this key. */
  presignPost(key: string, contentType: string, maxBytes: number, expiresSec?: number): Promise<PresignedPost>;
  publicUrl(key: string): string;
  /** Size in bytes if the object exists, else null. */
  head(key: string): Promise<number | null>;
  delete(key: string): Promise<void>;
}

const CACHE_CONTROL = 'public, max-age=31536000, immutable';

/* ─────────────────────────── Neon Object Storage (S3 API) ─────────────────────────── */

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data, 'utf8').digest();
}

function amzDates(date = new Date()) {
  const amzDate = date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); // 20270214T103000Z
  return { amzDate, dateStamp: amzDate.slice(0, 8) };
}

export function encodeKey(key: string): string {
  return key.split('/').map(encodeURIComponent).join('/');
}

export class S3Storage implements Storage {
  readonly driver = 's3' as const;
  private readonly aws: AwsClient;

  constructor(private readonly cfg: Extract<StorageConfig, { driver: 's3' }>) {
    this.aws = new AwsClient({
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
      service: 's3',
      region: cfg.region,
    });
  }

  private objectUrl(key: string): string {
    // Neon uses path-style addressing only.
    return `${this.cfg.endpoint}/${this.cfg.bucket}/${encodeKey(key)}`;
  }

  async presignPost(key: string, contentType: string, maxBytes: number, expiresSec = 600): Promise<PresignedPost> {
    const { amzDate, dateStamp } = amzDates();
    const credential = `${this.cfg.accessKeyId}/${dateStamp}/${this.cfg.region}/s3/aws4_request`;
    const policy = {
      expiration: new Date(Date.now() + expiresSec * 1000).toISOString(),
      conditions: [
        { bucket: this.cfg.bucket },
        { key },
        { 'Content-Type': contentType },
        { 'Cache-Control': CACHE_CONTROL },
        ['content-length-range', 1, maxBytes],
        { 'x-amz-algorithm': 'AWS4-HMAC-SHA256' },
        { 'x-amz-credential': credential },
        { 'x-amz-date': amzDate },
      ],
    };
    const policyB64 = Buffer.from(JSON.stringify(policy), 'utf8').toString('base64');
    const kDate = hmac(`AWS4${this.cfg.secretAccessKey}`, dateStamp);
    const kRegion = hmac(kDate, this.cfg.region);
    const kService = hmac(kRegion, 's3');
    const kSigning = hmac(kService, 'aws4_request');
    const signature = createHmac('sha256', kSigning).update(policyB64, 'utf8').digest('hex');
    return {
      url: `${this.cfg.endpoint}/${this.cfg.bucket}`,
      fields: {
        key,
        'Content-Type': contentType,
        'Cache-Control': CACHE_CONTROL,
        'x-amz-algorithm': 'AWS4-HMAC-SHA256',
        'x-amz-credential': credential,
        'x-amz-date': amzDate,
        policy: policyB64,
        'x-amz-signature': signature,
      },
    };
  }

  publicUrl(key: string): string {
    return this.objectUrl(key);
  }

  async head(key: string): Promise<number | null> {
    const res = await this.aws.fetch(this.objectUrl(key), { method: 'HEAD' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Storage HEAD failed (${res.status})`);
    const len = Number(res.headers.get('content-length'));
    return Number.isFinite(len) ? len : 0;
  }

  async delete(key: string): Promise<void> {
    const res = await this.aws.fetch(this.objectUrl(key), { method: 'DELETE' });
    if (!res.ok && res.status !== 404) throw new Error(`Storage DELETE failed (${res.status})`);
  }
}

/* ─────────────────────────── Local disk (development) ─────────────────────────── */

/**
 * Mimics the S3 POST flow so the admin's upload code is identical in dev:
 * the browser POSTs multipart form data to /dev-storage/upload on this server.
 */
export class LocalStorage implements Storage {
  readonly driver = 'local' as const;
  private readonly root: string;
  private readonly secret = randomBytes(32);

  constructor(
    cfg: Extract<StorageConfig, { driver: 'local' }>,
    private readonly publicApiUrl: string,
  ) {
    this.root = resolve(cfg.dir);
  }

  private pathFor(key: string): string {
    const p = normalize(join(this.root, key));
    if (!p.startsWith(this.root)) throw new Error('Invalid key');
    return p;
  }

  sign(key: string, contentType: string, maxBytes: number, expires: number): string {
    return createHash('sha256')
      .update(this.secret)
      .update(`${key}\n${contentType}\n${maxBytes}\n${expires}`)
      .digest('hex');
  }

  verify(fields: Record<string, string>): { key: string; contentType: string; maxBytes: number } | null {
    const { key, 'Content-Type': contentType, 'x-max-bytes': max, 'x-expires': exp, 'x-signature': sig } = fields;
    if (!key || !contentType || !max || !exp || !sig) return null;
    if (Number(exp) < Date.now()) return null;
    const expected = Buffer.from(this.sign(key, contentType, Number(max), Number(exp)), 'hex');
    const given = Buffer.from(sig, 'hex');
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    return { key, contentType, maxBytes: Number(max) };
  }

  async presignPost(key: string, contentType: string, maxBytes: number, expiresSec = 600): Promise<PresignedPost> {
    const expires = Date.now() + expiresSec * 1000;
    return {
      url: `${this.publicApiUrl}/dev-storage/upload`,
      fields: {
        key,
        'Content-Type': contentType,
        'x-max-bytes': String(maxBytes),
        'x-expires': String(expires),
        'x-signature': this.sign(key, contentType, maxBytes, expires),
      },
    };
  }

  async write(key: string, data: Uint8Array, contentType: string): Promise<void> {
    const p = this.pathFor(key);
    await mkdir(dirname(p), { recursive: true });
    await writeFile(p, data);
    await writeFile(`${p}.type`, contentType);
  }

  async read(key: string): Promise<{ data: Buffer; contentType: string } | null> {
    try {
      const p = this.pathFor(key);
      const [data, contentType] = await Promise.all([readFile(p), readFile(`${p}.type`, 'utf8').catch(() => 'application/octet-stream')]);
      return { data, contentType };
    } catch {
      return null;
    }
  }

  publicUrl(key: string): string {
    return `${this.publicApiUrl}/dev-storage/files/${encodeKey(key)}`;
  }

  async head(key: string): Promise<number | null> {
    try {
      return (await stat(this.pathFor(key))).size;
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    const p = this.pathFor(key);
    await rm(p, { force: true });
    await rm(`${p}.type`, { force: true });
  }
}

export function createStorage(cfg: StorageConfig, publicApiUrl: string): Storage {
  return cfg.driver === 's3' ? new S3Storage(cfg) : new LocalStorage(cfg, publicApiUrl);
}
