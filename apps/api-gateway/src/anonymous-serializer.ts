import type { FastifyInstance, FastifyRequest } from 'fastify';

export type GatewayRequestContext = FastifyRequest & {
  anonymousViewer?: boolean;
};

const GENERIC_AUTHOR = { name: 'GenX user' } as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPostLike = (item: Record<string, unknown>): boolean =>
  typeof item.id === 'string' &&
  ('authorId' in item || 'caption' in item || 'media' in item || 'kind' in item || 'author' in item);

const stripAuthorFields = (post: Record<string, unknown>): Record<string, unknown> => {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(post)) {
    if (
      key === 'authorId' ||
      key === 'username' ||
      key === 'authorUsername' ||
      key === 'avatarUrl' ||
      key === 'authorAvatarUrl' ||
      key === 'avatarMediaId' ||
      key === 'author'
    ) {
      continue;
    }
    sanitized[key] = value;
  }
  sanitized.author = { ...GENERIC_AUTHOR };
  return sanitized;
};

export const serializeForAnonymousViewer = (payload: unknown): unknown => {
  if (!isRecord(payload)) return payload;

  if (Array.isArray(payload.posts) || Array.isArray(payload.users)) {
    const out: Record<string, unknown> = { ...payload };
    if (Array.isArray(payload.users)) out.users = [];
    if (Array.isArray(payload.posts)) {
      out.posts = payload.posts.map((post) => (isRecord(post) ? stripAuthorFields(post) : post));
    }
    if (Array.isArray(payload.items)) {
      out.items = payload.items
        .filter((item) => !(isRecord(item) && item.type === 'USER'))
        .map((item) => (isRecord(item) && isPostLike(item) ? stripAuthorFields(item) : item));
    }
    return out;
  }

  if (Array.isArray(payload.items)) {
    return {
      ...payload,
      items: payload.items.map((item) =>
        isRecord(item) && isPostLike(item) ? stripAuthorFields(item) : item
      ),
    };
  }

  if (isPostLike(payload)) {
    return stripAuthorFields(payload);
  }

  return payload;
};

/**
 * Registers a single gateway preSerialization serializer that strips author IDs,
 * usernames, and avatar links from public post payloads for ANONYMOUS viewers.
 */
export const registerAnonymousPostSerializer = (app: FastifyInstance): void => {
  app.addHook('preSerialization', async (request, reply, payload) => {
    if (!(request as GatewayRequestContext).anonymousViewer) return payload;
    if (reply.statusCode >= 400) return payload;
    return serializeForAnonymousViewer(payload);
  });
};
