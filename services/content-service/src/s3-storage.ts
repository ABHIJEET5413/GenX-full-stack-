import { createHash, createHmac } from 'node:crypto';
import type { ObjectStorageSigner, ObjectStorageVerifier } from './media.js';

type RequestExecutor = (input: URL, init: RequestInit) => Promise<{ status: number }>;
type StorageConfig = { endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string; region: string };
export type MultipartPart = { partNumber: number; eTag: string };
const hash = (value: string | Buffer): string => createHash('sha256').update(value).digest('hex');
const hmac = (key: string | Buffer, value: string): Buffer => createHmac('sha256', key).update(value).digest();

export class S3CompatibleStorage implements ObjectStorageSigner, ObjectStorageVerifier {
  constructor(private readonly config: StorageConfig, private readonly execute: RequestExecutor = async (input, init) => fetch(input, init)) {}
  async createUpload(objectKey: string, contentType: string, _contentLength: number): Promise<{ uploadUrl: string; expiresAt: Date }> {
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    return { uploadUrl: this.presign('PUT', objectKey, expiresAt, { 'content-type': contentType }), expiresAt };
  }
  createDownload(objectKey: string): string { return this.presign('GET', objectKey, new Date(Date.now() + 15 * 60 * 1000), {}); }
  async putObject(objectKey: string, body: Buffer, contentType: string, cacheControl = 'public, max-age=31536000, immutable'): Promise<void> {
    const date = new Date();
    const target = this.target(objectKey);
    const payloadHash = hash(body);
    const headers: Record<string, string> = {
      'cache-control': cacheControl,
      'content-type': contentType,
      host: target.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': this.stamp(date).full,
    };
    const authorization = this.authorization('PUT', target, date, '', headers, payloadHash);
    const response = await this.execute(target, {
      method: 'PUT',
      headers: { ...headers, authorization },
      body: new Uint8Array(body),
    });
    if (response.status < 200 || response.status >= 300) throw new Error('OBJECT_PUT_FAILED');
  }
  async deleteObject(objectKey: string): Promise<void> {
    const date = new Date(); const target = this.target(objectKey);
    const headers = { host: target.host, 'x-amz-content-sha256': 'UNSIGNED-PAYLOAD', 'x-amz-date': this.stamp(date).full };
    const authorization = this.authorization('DELETE', target, date, '', headers, 'UNSIGNED-PAYLOAD');
    const response = await this.execute(target, { method: 'DELETE', headers: { ...headers, authorization } });
    if (response.status >= 400 && response.status !== 404) throw new Error('OBJECT_DELETE_FAILED');
  }
  async exists(objectKey: string): Promise<boolean> {
    const date = new Date(); const target = this.target(objectKey); const headers = { host: target.host, 'x-amz-content-sha256': 'UNSIGNED-PAYLOAD', 'x-amz-date': this.stamp(date).full };
    const authorization = this.authorization('HEAD', target, date, '', headers, 'UNSIGNED-PAYLOAD');
    const response = await this.execute(target, { method: 'HEAD', headers: { ...headers, authorization } });
    return response.status >= 200 && response.status < 300;
  }
  async createMultipart(objectKey: string, contentType: string): Promise<{ uploadId: string; expiresAt: Date }> {
    const date = new Date(); const target = this.target(objectKey); target.search = 'uploads=';
    const headers = { host: target.host, 'content-type': contentType, 'x-amz-content-sha256': 'UNSIGNED-PAYLOAD', 'x-amz-date': this.stamp(date).full };
    const response = await fetch(target, { method: 'POST', headers: { ...headers, authorization: this.authorization('POST', target, date, 'uploads=', headers, 'UNSIGNED-PAYLOAD') } });
    const text = await response.text(); const uploadId = /<UploadId>([^<]+)<\/UploadId>/.exec(text)?.[1];
    if (!response.ok || !uploadId) throw new Error('MULTIPART_INIT_FAILED');
    return { uploadId, expiresAt: new Date(Date.now() + 15 * 60 * 1000) };
  }
  createPartUrl(objectKey: string, uploadId: string, partNumber: number, expiresAt: Date): string {
    if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10_000) throw new Error('INVALID_PART_NUMBER');
    return this.presign('PUT', objectKey, expiresAt, {}, { partNumber: String(partNumber), uploadId });
  }
  async completeMultipart(objectKey: string, uploadId: string, parts: MultipartPart[]): Promise<void> {
    const date = new Date(); const target = this.target(objectKey); target.searchParams.set('uploadId', uploadId);
    const body = `<CompleteMultipartUpload>${parts.sort((left, right) => left.partNumber - right.partNumber).map((part) => `<Part><PartNumber>${part.partNumber}</PartNumber><ETag>${part.eTag}</ETag></Part>`).join('')}</CompleteMultipartUpload>`;
    const payloadHash = hash(body); const headers = { host: target.host, 'content-type': 'application/xml', 'x-amz-content-sha256': payloadHash, 'x-amz-date': this.stamp(date).full };
    const response = await fetch(target, { method: 'POST', body, headers: { ...headers, authorization: this.authorization('POST', target, date, target.searchParams.toString(), headers, payloadHash) } });
    if (!response.ok) throw new Error('MULTIPART_COMPLETE_FAILED');
  }
  private presign(method: 'PUT' | 'GET', objectKey: string, expiresAt: Date, extraHeaders: Record<string, string>, extraQuery: Record<string, string> = {}): string {
    const target = this.target(objectKey); const date = new Date(); const stamp = this.stamp(date); const scope = `${stamp.day}/${this.config.region}/s3/aws4_request`;
    const headers = { ...extraHeaders, host: target.host }; const signedHeaders = Object.keys(headers).sort().join(';');
    const query = new URLSearchParams({ ...extraQuery, 'X-Amz-Algorithm': 'AWS4-HMAC-SHA256', 'X-Amz-Credential': `${this.config.accessKeyId}/${scope}`, 'X-Amz-Date': stamp.full, 'X-Amz-Expires': String(Math.max(1, Math.floor((expiresAt.valueOf() - date.valueOf()) / 1000))), 'X-Amz-SignedHeaders': signedHeaders });
    const canonicalQuery = [...query.entries()].sort(([left], [right]) => left.localeCompare(right)).map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join('&');
    const signature = this.signature(method, target, stamp, scope, canonicalQuery, headers, signedHeaders, 'UNSIGNED-PAYLOAD');
    query.set('X-Amz-Signature', signature); target.search = query.toString();
    return target.toString();
  }
  private authorization(method: string, target: URL, date: Date, query: string, headers: Record<string, string>, payloadHash: string): string {
    const stamp = this.stamp(date); const scope = `${stamp.day}/${this.config.region}/s3/aws4_request`; const signedHeaders = Object.keys(headers).sort().join(';');
    const signature = this.signature(method, target, stamp, scope, query, headers, signedHeaders, payloadHash);
    return `AWS4-HMAC-SHA256 Credential=${this.config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  }
  private signature(method: string, target: URL, stamp: { day: string; full: string }, scope: string, query: string, headers: Record<string, string>, signedHeaders: string, payloadHash: string): string {
    const canonicalHeaders = Object.entries(headers).sort(([left], [right]) => left.localeCompare(right)).map(([key, value]) => `${key}:${value}\n`).join('');
    const canonical = `${method}\n${target.pathname}\n${query}\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
    const text = `AWS4-HMAC-SHA256\n${stamp.full}\n${scope}\n${hash(canonical)}`;
    const dateKey = hmac(`AWS4${this.config.secretAccessKey}`, stamp.day); const regionKey = hmac(dateKey, this.config.region); const serviceKey = hmac(regionKey, 's3');
    return hmac(hmac(serviceKey, 'aws4_request'), text).toString('hex');
  }
  private target(objectKey: string): URL { const target = new URL(this.config.endpoint); target.pathname = `${target.pathname.replace(/\/$/, '')}/${encodeURIComponent(this.config.bucket)}/${objectKey.split('/').map(encodeURIComponent).join('/')}`; return target; }
  private stamp(date: Date): { day: string; full: string } { const value = date.toISOString().replace(/[:-]|\.\d{3}/g, ''); return { day: value.slice(0, 8), full: value }; }
}
