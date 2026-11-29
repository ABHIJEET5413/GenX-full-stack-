import { BaseHttpServiceClient, type ServiceResult } from './http-utils.js';

export type ContentServiceResult = ServiceResult;

export interface ContentServiceClient {
  request(path: string, userId: string, requestId: string, body: unknown): Promise<ContentServiceResult>;
  patch?(path: string, userId: string, requestId: string, body: unknown): Promise<ContentServiceResult>;
  get(path: string, userId: string, requestId: string, extraHeaders?: Record<string, string>): Promise<ContentServiceResult>;
  delete?(path: string, userId: string, requestId: string): Promise<ContentServiceResult>;
}

export class HttpContentServiceClient extends BaseHttpServiceClient implements ContentServiceClient {
  override request(path: string, userId: string, requestId: string, body: unknown): Promise<ContentServiceResult> {
    return super.request(path, userId, requestId, body);
  }
  override patch(path: string, userId: string, requestId: string, body: unknown): Promise<ContentServiceResult> {
    return super.patch(path, userId, requestId, body);
  }
}
