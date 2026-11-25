import { BaseHttpServiceClient, type ServiceResult } from './http-utils.js';

export type MessagingServiceResult = ServiceResult;

export interface MessagingServiceClient {
  request(path: string, userId: string, requestId: string, body: unknown): Promise<MessagingServiceResult>;
  get?(path: string, userId: string, requestId: string): Promise<MessagingServiceResult>;
  delete?(path: string, userId: string, requestId: string): Promise<MessagingServiceResult>;
}

export class HttpMessagingServiceClient extends BaseHttpServiceClient implements MessagingServiceClient {
  override request(path: string, userId: string, requestId: string, body: unknown): Promise<MessagingServiceResult> {
    return super.request(path, userId, requestId, body);
  }
}
