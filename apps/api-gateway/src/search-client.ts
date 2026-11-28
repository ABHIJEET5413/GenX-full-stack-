import { BaseHttpServiceClient, type ServiceResult } from './http-utils.js';

export type SearchServiceResult = ServiceResult;

export interface SearchServiceClient {
  get(path: string, userId: string, requestId: string, extraHeaders?: Record<string, string>): Promise<SearchServiceResult>;
  request(path: string, userId: string, requestId: string, body: unknown): Promise<SearchServiceResult>;
}

export class HttpSearchServiceClient extends BaseHttpServiceClient implements SearchServiceClient {}
