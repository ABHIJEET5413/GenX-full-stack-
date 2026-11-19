export type UserServiceResult = { status: number; body: unknown };
export interface UserServiceClient { request(path: string, userId: string, requestId: string, body: unknown): Promise<UserServiceResult>; get(path: string, userId: string, requestId: string): Promise<UserServiceResult>; }

export class HttpUserServiceClient implements UserServiceClient {
  constructor(private readonly baseUrl: string) {}
  async request(path: string, userId: string, requestId: string, body: unknown): Promise<UserServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-request-id': requestId, 'x-genx-user-id': userId }, body: JSON.stringify(body) });
    return { status: response.status, body: response.status === 204 ? undefined : await response.json() };
  }
  async get(path: string, userId: string, requestId: string): Promise<UserServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, { headers: { 'x-request-id': requestId, 'x-genx-user-id': userId } });
    return { status: response.status, body: await response.json() };
  }
}
