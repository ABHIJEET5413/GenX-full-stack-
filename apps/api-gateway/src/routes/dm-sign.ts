export type MediaUrlSigner = { createDownload(objectKey: string): string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const resolveSignedUrl = (
  signer: MediaUrlSigner | undefined,
  objectKey: unknown,
  existingUrl?: unknown,
): string | null => {
  if (typeof existingUrl === 'string' && existingUrl.length > 0) return existingUrl;
  if (typeof objectKey !== 'string' || objectKey.length === 0) return null;
  if (objectKey.startsWith('http://') || objectKey.startsWith('https://')) return objectKey;
  return signer ? signer.createDownload(objectKey) : null;
};

export const signPeerSummary = (
  peer: unknown,
  signer: MediaUrlSigner | undefined,
): Record<string, unknown> | null => {
  if (!isRecord(peer)) return null;
  const avatarUrl = resolveSignedUrl(signer, peer.avatarObjectKey, peer.avatarUrl);
  const { avatarObjectKey: _omitted, ...rest } = peer;
  return { ...rest, avatarUrl };
};

export const signMediaAttachment = (
  attachment: unknown,
  signer: MediaUrlSigner | undefined,
): Record<string, unknown> | null => {
  if (!isRecord(attachment)) return null;
  const url = resolveSignedUrl(signer, attachment.objectKey, attachment.url);
  const { objectKey: _omitted, ...rest } = attachment;
  return url ? { ...rest, url } : rest;
};

export const signSharedPost = (
  post: unknown,
  signer: MediaUrlSigner | undefined,
): Record<string, unknown> | null => {
  if (!isRecord(post)) return null;
  const thumbnailUrl = resolveSignedUrl(signer, post.thumbnailObjectKey, post.thumbnailUrl);
  const { thumbnailObjectKey: _omitted, ...rest } = post;
  return { ...rest, thumbnailUrl };
};

export const signMessageView = (
  body: unknown,
  signer: MediaUrlSigner | undefined,
): unknown => {
  if (!isRecord(body)) return body;
  const mediaUrls = Array.isArray(body.mediaUrls)
    ? body.mediaUrls.map((entry) => signMediaAttachment(entry, signer)).filter((e) => e !== null)
    : [];
  const sharedPost = body.sharedPost ? signSharedPost(body.sharedPost, signer) : null;
  return { ...body, mediaUrls, sharedPost };
};

export const signConversationListPayload = (
  body: unknown,
  signer: MediaUrlSigner | undefined,
): unknown => {
  if (!isRecord(body) || !Array.isArray(body.items)) return body;
  return {
    ...body,
    items: body.items.map((item) => {
      if (!isRecord(item)) return item;
      return item.peer ? { ...item, peer: signPeerSummary(item.peer, signer) } : item;
    }),
  };
};

export const signConversationDetailPayload = (
  body: unknown,
  signer: MediaUrlSigner | undefined,
): unknown => {
  if (!isRecord(body)) return body;
  return body.peer ? { ...body, peer: signPeerSummary(body.peer, signer) } : body;
};

export const signMessagesPagePayload = (
  body: unknown,
  signer: MediaUrlSigner | undefined,
): unknown => {
  if (!isRecord(body) || !Array.isArray(body.items)) return body;
  return { ...body, items: body.items.map((item) => signMessageView(item, signer)) };
};

export const signSharedMediaPagePayload = (
  body: unknown,
  signer: MediaUrlSigner | undefined,
): unknown => {
  if (!isRecord(body) || !Array.isArray(body.items)) return body;
  return {
    ...body,
    items: body.items.map((item) =>
      isRecord(item) ? { ...item, attachment: signMediaAttachment(item.attachment, signer) } : item,
    ),
  };
};

export const signBlockedUsersPayload = (
  body: unknown,
  signer: MediaUrlSigner | undefined,
): unknown => {
  if (!isRecord(body) || !Array.isArray(body.items)) return body;
  return {
    ...body,
    items: body.items.map((item) => {
      if (!isRecord(item)) return item;
      const id = typeof item.id === 'string' ? item.id : item.userId;
      const avatarUrl = resolveSignedUrl(signer, item.avatarObjectKey, item.avatarUrl);
      const { avatarObjectKey: _omitted, ...rest } = item;
      return { ...rest, ...(id ? { id } : {}), avatarUrl };
    }),
  };
};
