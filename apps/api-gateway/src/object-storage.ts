import { createHash, createHmac } from 'node:crypto';
import { S3DownloadUrlSigner, type MediaUrlSignerConfig } from '@genx/config';

const hash = (value: string | Buffer): string => createHash('sha256').update(value).digest('hex');
const hmac = (key: string | Buffer, value: string): Buffer => createHmac('sha256', key).update(value).digest();

export interface GatewayObjectStorage {
  createDownload(objectKey: string, ttlSeconds?: number): string;
  putObject(objectKey: string, body: Buffer, contentType: string, cacheControl?: string): Promise<void>;
  deleteObject(objectKey: string): Promise<void>;
}

export class S3GatewayObjectStorage extends S3DownloadUrlSigner implements GatewayObjectStorage {
  private readonly cfg: MediaUrlSignerConfig;

  constructor(config: MediaUrlSignerConfig) {
    super(config);
    this.cfg = config;
  }

  async putObject(
    objectKey: string,
    body: Buffer,
    contentType: string,
    cacheControl = 'public, max-age=31536000, immutable',
  ): Promise<void> {
    const target = this.buildTarget(objectKey);
    const payloadHash = hash(body);
    const stamp = this.formatStamp(new Date());
    const headers: Record<string, string> = {
      'cache-control': cacheControl,
      'content-type': contentType,
      host: target.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': stamp.full,
    };
    const authorization = this.signHeader('PUT', target, stamp, headers, payloadHash);
    const res = await fetch(target, {
      method: 'PUT',
      headers: { ...headers, authorization },
      body: new Uint8Array(body),
    });
    if (!res.ok) {
      throw new Error(`OBJECT_PUT_FAILED:${res.status}`);
    }
  }

  async deleteObject(objectKey: string): Promise<void> {
    const target = this.buildTarget(objectKey);
    const stamp = this.formatStamp(new Date());
    const headers: Record<string, string> = {
      host: target.host,
      'x-amz-content-sha256': 'UNSIGNED-PAYLOAD',
      'x-amz-date': stamp.full,
    };
    const authorization = this.signHeader('DELETE', target, stamp, headers, 'UNSIGNED-PAYLOAD');
    const res = await fetch(target, {
      method: 'DELETE',
      headers: { ...headers, authorization },
    });
    if (!res.ok && res.status !== 404) {
      throw new Error(`OBJECT_DELETE_FAILED:${res.status}`);
    }
  }

  private buildTarget(objectKey: string): URL {
    const target = new URL(this.cfg.endpoint);
    target.pathname = `${target.pathname.replace(/\/$/, '')}/${encodeURIComponent(this.cfg.bucket)}/${objectKey.split('/').map(encodeURIComponent).join('/')}`;
    return target;
  }

  private formatStamp(date: Date): { day: string; full: string } {
    const value = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
    return { day: value.slice(0, 8), full: value };
  }

  private signHeader(
    method: string,
    target: URL,
    stamp: { day: string; full: string },
    headers: Record<string, string>,
    payloadHash: string,
  ): string {
    const scope = `${stamp.day}/${this.cfg.region}/s3/aws4_request`;
    const signedHeaders = Object.keys(headers).sort().join(';');
    const canonicalHeaders = Object.entries(headers)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}\n`)
      .join('');
    const canonical = `${method}\n${target.pathname}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
    const text = `AWS4-HMAC-SHA256\n${stamp.full}\n${scope}\n${hash(canonical)}`;
    const kDate = hmac(`AWS4${this.cfg.secretAccessKey}`, stamp.day);
    const kRegion = hmac(kDate, this.cfg.region);
    const kService = hmac(kRegion, 's3');
    const kSigning = hmac(kService, 'aws4_request');
    const sig = hmac(kSigning, text).toString('hex');
    return `AWS4-HMAC-SHA256 Credential=${this.cfg.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${sig}`;
  }
}
