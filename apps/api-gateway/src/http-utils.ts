export type ServiceResult = { status: number; body: unknown };

export const parseResponseBody = async (response: Response): Promise<unknown> => {
  if (response.status === 204 || response.status === 304) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

export class BaseHttpServiceClient {
  constructor(protected readonly baseUrl: string) {}

  async request(
    path: string,
    userId: string,
    requestId: string,
    body: unknown,
    isTeen?: boolean
  ): Promise<ServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        'x-request-id': requestId,
        'x-genx-user-id': userId,
        ...(isTeen ? { 'x-genx-teen': 'true' } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    return { status: response.status, body: await parseResponseBody(response) };
  }

  async get(path: string, userId: string, requestId: string, extraHeaders?: Record<string, string>): Promise<ServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: { 'x-request-id': requestId, 'x-genx-user-id': userId, ...(extraHeaders ?? {}) }
    });
    return { status: response.status, body: await parseResponseBody(response) };
  }

  async delete(path: string, userId: string, requestId: string): Promise<ServiceResult> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'DELETE',
      headers: { 'x-request-id': requestId, 'x-genx-user-id': userId }
    });
    return { status: response.status, body: await parseResponseBody(response) };
  }
}
