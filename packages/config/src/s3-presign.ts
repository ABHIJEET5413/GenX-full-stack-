import { createHash, createHmac } from 'node:crypto';

export type MediaUrlSignerConfig = {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
};

const hash = (value: string): string => createHash('sha256').update(value).digest('hex');
const hmac = (key: string | Buffer, value: string): Buffer => createHmac('sha256', key).update(value).digest();

/** Generates short-lived AWS SigV4 presigned GET URLs for S3-compatible object keys. */
export class S3DownloadUrlSigner {
  constructor(private readonly config: MediaUrlSignerConfig) {}

  createDownload(objectKey: string, ttlSeconds = 15 * 60): string {
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    const date = new Date();
    const full = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const day = full.slice(0, 8);
    const target = new URL(this.config.endpoint);
    target.pathname = `${target.pathname.replace(/\/$/, '')}/${encodeURIComponent(this.config.bucket)}/${objectKey.split('/').map(encodeURIComponent).join('/')}`;

    const scope = `${day}/${this.config.region}/s3/aws4_request`;
    const headers: Record<string, string> = { host: target.host };
    const signedHeaders = 'host';
    const query = new URLSearchParams({
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': `${this.config.accessKeyId}/${scope}`,
      'X-Amz-Date': full,
      'X-Amz-Expires': String(Math.max(1, Math.floor((expiresAt.valueOf() - date.valueOf()) / 1000))),
      'X-Amz-SignedHeaders': signedHeaders,
    });
    const canonicalQuery = [...query.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
    const canonicalHeaders = `${Object.entries(headers).map(([k, v]) => `${k}:${v}\n`).join('')}`;
    const canonical = `GET\n${target.pathname}\n${canonicalQuery}\n${canonicalHeaders}\n${signedHeaders}\nUNSIGNED-PAYLOAD`;
    const stringToSign = `AWS4-HMAC-SHA256\n${full}\n${scope}\n${hash(canonical)}`;
    const kDate = hmac(`AWS4${this.config.secretAccessKey}`, day);
    const kRegion = hmac(kDate, this.config.region);
    const kService = hmac(kRegion, 's3');
    const kSigning = hmac(kService, 'aws4_request');
    const signature = hmac(kSigning, stringToSign).toString('hex');
    query.set('X-Amz-Signature', signature);
    target.search = query.toString();
    return target.toString();
  }
}
