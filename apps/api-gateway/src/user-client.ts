import { BaseHttpServiceClient, type ServiceResult } from './http-utils.js';

export type UserServiceResult = ServiceResult;

export interface UserServiceClient {
  request(path: string, userId: string, requestId: string, body: unknown, isTeen?: boolean): Promise<UserServiceResult>;
  patch?(path: string, userId: string, requestId: string, body: unknown, isTeen?: boolean): Promise<UserServiceResult>;
  get(path: string, userId: string, requestId: string): Promise<UserServiceResult>;
  delete?(path: string, userId: string, requestId: string): Promise<UserServiceResult>;
}

export class HttpUserServiceClient extends BaseHttpServiceClient implements UserServiceClient {}
