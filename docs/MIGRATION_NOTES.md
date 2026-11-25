# Migration notes

All Prisma schema migrations across GenX services follow the expand-and-contract pattern and **must** be applied via `prisma migrate deploy` (never `prisma db push`). Always deploy backward-compatible schema expansions before application code that reads/writes new columns, and disable feature flags before executing contract/rollback DDL.

---

## auth-service (`services/auth-service/prisma/migrations/`)

### 1. `20261104100000_init`
- **Changes**: Additive baseline creating `User` (`id`, `email` unique, `username` unique, `status` default `'PENDING_VERIFICATION'`, `createdAt`, `updatedAt`), `PasswordCredential` (`userId` PK/FK -> `User(id) ON DELETE CASCADE`, `passwordHash`, `updatedAt`), `Session` (`id`, `userId` FK -> `User(id) ON DELETE CASCADE`, `refreshTokenHash` unique, `familyId`, `expiresAt`, `revokedAt`, `createdAt`; indexes `Session_userId_expiresAt_idx`, `Session_familyId_idx`), and `OutboxEvent` (`id`, `topic`, `aggregateId`, `payload` JSONB, `createdAt`, `publishedAt`; index `OutboxEvent_publishedAt_createdAt_idx`).
- **Expand/Contract**: Purely additive baseline.
- **Rollback**: Drop `OutboxEvent`, `Session`, `PasswordCredential`, then `User` only before production data exists.

### 2. `20261121100000_totp`
- **Changes**: Creates `TotpCredential` (`userId` PK/FK -> `User(id) ON DELETE CASCADE`, `encryptedSecret`, `verifiedAt`, `createdAt`, `updatedAt`).
- **Expand/Contract**: Purely additive expand; safe to deploy before TOTP enrollment/verification routes are exposed.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "TotpCredential";
  ```
  *(Irreversibly removes enrolled TOTP secrets.)*

### 3. `20261121110000_birth_date`
- **Changes**: Adds `User.birthDate` (`TIMESTAMPTZ`), backfills `NULL` rows with `'1900-01-01T00:00:00.000Z'`, then enforces `ALTER COLUMN "birthDate" SET NOT NULL`.
- **Expand/Contract**: Combined expand (`ADD COLUMN`), backfill (`UPDATE`), and contract (`SET NOT NULL`). On very large tables, split into nullable expand, dual-write deploy, batched backfill, and separate `SET NOT NULL` contract. Legacy backfilled accounts default to adult (`isTeen = false`).
- **Rollback**:
  ```sql
  ALTER TABLE "User" DROP COLUMN IF EXISTS "birthDate";
  ```
  *(Code reading `birthDate` must be rolled back first; drops stored birth dates.)*

### 4. `20261126100000_oauth_passkeys_alerts`
- **Changes**:
  - Creates `OAuthAccount` (`id`, `userId` FK -> `User(id) ON DELETE CASCADE`, `provider`, `providerAccountId`, `email`, `createdAt`; unique `(provider, providerAccountId)`, index `OAuthAccount_userId_idx`).
  - Creates `PasskeyCredential` (`id`, `userId` FK -> `User(id) ON DELETE CASCADE`, `credentialId` unique, `publicKey`, `counter` default `0`, `deviceName`, `createdAt`; index `PasskeyCredential_userId_idx`).
  - Creates `PasskeyChallenge` (`id`, `userId` nullable FK -> `User(id) ON DELETE CASCADE`, `challenge` unique, `type`, `expiresAt`, `createdAt`; indexes `PasskeyChallenge_userId_idx`, `PasskeyChallenge_expiresAt_idx`).
- **Expand/Contract**: Purely additive expand; runtime behavior gated by `ENABLE_MOCK_OAUTH` / OAuth client credentials and `ENABLE_WEBAUTHN`.
- **Rollback**: Disable `ENABLE_WEBAUTHN` and OAuth routes, then execute:
  ```sql
  DROP TABLE IF EXISTS "PasskeyChallenge";
  DROP TABLE IF EXISTS "PasskeyCredential";
  DROP TABLE IF EXISTS "OAuthAccount";
  ```

---

## user-service (`services/user-service/prisma/migrations/`)

### 1. `20261104130000_init`
- **Changes**: Additive baseline creating `Profile` (`userId` PK, `displayName`, `bio`, `isPrivate` default `false`, `createdAt`, `updatedAt`), `Relationship` (`sourceUserId`, `targetUserId`, `status` default `'FOLLOWING'`, `createdAt`, PK `(sourceUserId, targetUserId)`, index `Relationship_targetUserId_createdAt_idx`), `Block` (`sourceUserId`, `targetUserId`, `createdAt`, PK `(sourceUserId, targetUserId)`), and `OutboxEvent`.
- **Expand/Contract**: Purely additive baseline.
- **Rollback**: Drop `OutboxEvent`, `Block`, `Relationship`, `Profile` only before production data exists.

### 2. `20261105100000_relationship-preferences`
- **Changes**: Creates `RelationshipPreference` (`sourceUserId`, `targetUserId`, `preference`, `createdAt`, PK `(sourceUserId, targetUserId, preference)`, index `RelationshipPreference_sourceUserId_preference_idx`).
- **Expand/Contract**: Purely additive expand; independent of `Relationship` and `Block`.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "RelationshipPreference";
  ```

### 3. `20261121120000_teen_privacy`
- **Changes**: Adds `Profile.isTeen` (`BOOLEAN NOT NULL DEFAULT false`).
- **Expand/Contract**: Safe additive column with non-null default; apply before propagating `x-genx-teen` enforcement from the API gateway.
- **Rollback**:
  ```sql
  ALTER TABLE "Profile" DROP COLUMN IF EXISTS "isTeen";
  ```

### 4. `20261121130000_profile_metadata`
- **Changes**: Adds `Profile.avatarMediaId` (`UUID`, nullable) and `Profile.verifiedBadge` (`BOOLEAN NOT NULL DEFAULT false`).
- **Expand/Contract**: Purely additive expand with safe default.
- **Rollback**:
  ```sql
  ALTER TABLE "Profile"
    DROP COLUMN IF EXISTS "verifiedBadge",
    DROP COLUMN IF EXISTS "avatarMediaId";
  ```

### 5. `20261126100000_social_requests_presence`
- **Changes**:
  - Adds `Profile.presenceVisibility` (`TEXT NOT NULL DEFAULT 'EVERYONE'`) and `Profile.verificationStatus` (`TEXT NOT NULL DEFAULT 'NONE'`).
  - Creates `FollowRequestOperation` (`id`, `userId`, `idempotencyKey`, `requesterId`, `action`, `createdAt`; unique `(userId, idempotencyKey)`).
  - Creates `VerificationRequest` (`id`, `userId` unique, `reason`, `status` default `'PENDING'`, `createdAt`, `updatedAt`).
- **Expand/Contract**: Purely additive expand; defaults keep existing visibility `'EVERYONE'` and existing verification `'NONE'` without requiring backfill.
- **Rollback**: Roll back application callers first, then execute:
  ```sql
  DROP TABLE IF EXISTS "VerificationRequest";
  DROP TABLE IF EXISTS "FollowRequestOperation";
  ALTER TABLE "Profile" DROP COLUMN IF EXISTS "verificationStatus";
  ALTER TABLE "Profile" DROP COLUMN IF EXISTS "presenceVisibility";
  ```

---

## content-service (`services/content-service/prisma/migrations/`)

### 1. `20261105120000_init`
- **Changes**: Additive baseline creating `Post` (index `Post_authorId_createdAt_idx`), `MediaAsset` (`objectKey` unique), `PostMedia` (`postId` FK -> `Post(id) ON DELETE CASCADE`, PK `(postId, mediaId)`, unique `(postId, ordinal)`), and `OutboxEvent` (index `OutboxEvent_publishedAt_createdAt_idx`).
- **Expand/Contract**: Purely additive baseline.
- **Rollback**: Drop `OutboxEvent`, `PostMedia`, `MediaAsset`, `Post` only before production data exists.

### 2. `20261105150000_post-engagement`
- **Changes**: Creates `PostLike` (`postId` FK -> `Post(id) ON DELETE CASCADE`, `userId`, `createdAt`, PK `(postId, userId)`, index `PostLike_userId_createdAt_idx`) and `PostSave` (same layout + `PostSave_userId_createdAt_idx`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "PostSave";
  DROP TABLE IF EXISTS "PostLike";
  ```

### 3. `20261105160000_comments`
- **Changes**: Creates `Comment` (`id`, `postId` FK -> `Post(id) ON DELETE CASCADE`, `authorId`, `parentCommentId` self-FK -> `Comment(id) ON DELETE CASCADE`, `idempotencyKey`, `body`, `createdAt`, `updatedAt`; unique `(authorId, idempotencyKey)`, index `Comment_postId_parentCommentId_createdAt_id_idx`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "Comment";
  ```

### 4. `20261105170000_feed-read-model`
- **Changes**: Creates `FeedItem` (`id`, `viewerId`, `postId` FK -> `Post(id) ON DELETE CASCADE`, `authorId`, `publishedAt`; unique `(viewerId, postId)`, index `FeedItem_viewerId_publishedAt_postId_idx`).
- **Expand/Contract**: Purely additive read-model table gated behind `ENABLE_FEED_READ_MODEL`.
- **Rollback**: Set `ENABLE_FEED_READ_MODEL=false`, then:
  ```sql
  DROP TABLE IF EXISTS "FeedItem";
  ```
  *(Can be re-populated from `Post` and follower relationships.)*

### 5. `20261105180000_post-lifecycle`
- **Changes**: Adds `Post.pinnedAt` (`TIMESTAMPTZ`, nullable) and creates `PostMutation` (`id`, `authorId`, `postId`, `action`, `idempotencyKey`, `createdAt`; unique `(authorId, idempotencyKey)`, index `PostMutation_postId_createdAt_idx`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "PostMutation";
  ALTER TABLE "Post" DROP COLUMN IF EXISTS "pinnedAt";
  ```

### 6. `20261105190000_post-metadata`
- **Changes**: Creates `PostTag` (`postId` FK -> `Post(id) ON DELETE CASCADE`, `tag`, PK `(postId, tag)`, index `PostTag_tag_postId_idx`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "PostTag";
  ```

### 7. `20261105200000_multipart_uploads`
- **Changes**: Creates `MultipartUpload` (`mediaId` PK/FK -> `MediaAsset(id) ON DELETE CASCADE`, `ownerId`, `storageUploadId` unique, `partSize`, `expiresAt`, `completedAt`, index `MultipartUpload_ownerId_expiresAt_idx`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "MultipartUpload";
  ```

### 8. `20261105210000_fanout_operations`
- **Changes**: Creates `FanoutEventOperation` (`eventId` PK, `processedAt`) for idempotent fan-out event consumption.
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "FanoutEventOperation";
  ```
  *(Dropping deduplication history may cause re-delivery of un-acknowledged queue messages to re-execute.)*

### 9. `20261120100000_post_media_asset_relation`
- **Changes**: Adds foreign key constraint `PostMedia_mediaId_fkey` on `PostMedia("mediaId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE`.
- **Expand/Contract**: Contract/integrity step. Before applying in production, verify zero orphaned `PostMedia.mediaId` rows exist without a corresponding `MediaAsset.id`.
- **Rollback**:
  ```sql
  ALTER TABLE "PostMedia" DROP CONSTRAINT IF EXISTS "PostMedia_mediaId_fkey";
  ```

### 10. `20261125140000_stories_foundation`
- **Changes**: Creates `Story` (indexes `Story_authorId_expiresAt_id_idx`, `Story_expiresAt_id_idx`), `StoryMedia` (FK -> `Story` cascade, `MediaAsset` restrict), `StoryView` (`StoryView_viewerId_viewedAt_idx`), `StoryAudienceMember` (`StoryAudienceMember_userId_storyId_idx`), and `StoryOperation` (unique `(authorId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand establishing Phase 06 story persistence.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "StoryOperation";
  DROP TABLE IF EXISTS "StoryAudienceMember";
  DROP TABLE IF EXISTS "StoryView";
  DROP TABLE IF EXISTS "StoryMedia";
  DROP TABLE IF EXISTS "Story";
  ```

### 11. `20261126100000_collections_scheduling`
- **Changes**:
  - Adds `Post.scheduledAt` (`TIMESTAMPTZ`, nullable) and index `Post_status_scheduledAt_idx` on `("status", "scheduledAt")`.
  - Creates `Collection` (`id`, `ownerId`, `name`, `isPrivate` default `true`, `createdAt`, `updatedAt`; index `Collection_ownerId_createdAt_id_idx`).
  - Creates `CollectionItem` (`collectionId` FK -> `Collection(id) ON DELETE CASCADE`, `postId` FK -> `Post(id) ON DELETE CASCADE`, `addedAt`, PK `(collectionId, postId)`, index `CollectionItem_collectionId_addedAt_postId_idx`).
  - Creates `CollectionOperation` (`id`, `ownerId`, `idempotencyKey`, `collectionId`, `action`, `createdAt`; unique `(ownerId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand; background publishing of scheduled posts is gated by `ENABLE_SCHEDULED_POSTS`.
- **Rollback**: Disable `ENABLE_SCHEDULED_POSTS` and ensure no pending scheduled posts remain un-handled, then execute:
  ```sql
  DROP TABLE IF EXISTS "CollectionOperation";
  DROP TABLE IF EXISTS "CollectionItem";
  DROP TABLE IF EXISTS "Collection";
  DROP INDEX IF EXISTS "Post_status_scheduledAt_idx";
  ALTER TABLE "Post" DROP COLUMN IF EXISTS "scheduledAt";
  ```

### 12. `20261126120000_stories_reels_discovery`
- **Changes**:
  - Adds `Post.kind` (`VARCHAR(16) NOT NULL DEFAULT 'POST'`), `Post.durationMs` (`INTEGER`), `Post.audioTrack` (`TEXT`), `Post.hlsManifestKey` (`TEXT`), and index `Post_kind_createdAt_id_idx`.
  - Creates `PostMention` (`postId` FK -> `Post(id) ON DELETE CASCADE`, `username`, `createdAt`, PK `(postId, username)`, index `PostMention_username_postId_idx`).
  - Creates `StoryReaction`, `StoryReply`, `StoryPoll`, `StoryPollVote`, `StoryQuestion`, `StoryQuestionAnswer`, `StoryHighlight`, `StoryHighlightItem`.
- **Expand/Contract**: Purely additive expand for Phase 06 stories, highlights, interactive stickers, reels, and mentions.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "StoryHighlightItem", "StoryHighlight", "StoryQuestionAnswer", "StoryQuestion", "StoryPollVote", "StoryPoll", "StoryReply", "StoryReaction", "PostMention";
  DROP INDEX IF EXISTS "Post_kind_createdAt_id_idx";
  ALTER TABLE "Post" DROP COLUMN IF EXISTS "hlsManifestKey", DROP COLUMN IF EXISTS "audioTrack", DROP COLUMN IF EXISTS "durationMs", DROP COLUMN IF EXISTS "kind";
  ```

---

## search-service (`services/search-service/prisma/migrations/`)

### 1. `20261126120000_init_search`
- **Changes**: Additive baseline creating `SearchDocument` (`id`, `entityId`, `type`, `title`, `subtitle`, `tags` `TEXT[]`, `score`, `createdAt`, `updatedAt`; unique `(type, entityId)`, index `SearchDocument_type_score_id_idx`) and `SearchEventOperation` (`eventId` PK, `lagMs`, `processedAt`).
- **Expand/Contract**: Purely additive baseline for search fallback & event indexing lag tracking.
- **Rollback**: Drop `SearchEventOperation` and `SearchDocument` before production indexing data is relied upon.

---

## call-service, live-service, watch-service (Phase 07 baselines)

### 1. `20261126140000_init_calls`, `20261126140000_init_live`, `20261126140000_init_watch`
- **Changes**: Additive baselines creating `CallSession`/`CallParticipant`/`CallSignal`/`CallOperation`, `LiveStream`/`LiveChatMessage`/`LiveOperation`, and `WatchParty`/`WatchPartyMember`/`WatchPartyChat`/`WatchOperation` plus each service's `OutboxEvent`.
- **Expand/Contract**: Purely additive per-service schema baselines.
- **Rollback**: Drop the respective service tables only before live production sessions exist.

---

## messaging-service (`services/messaging-service/prisma/migrations/`)

### 1. `20261106100000_init`
- **Changes**: Additive baseline creating `Conversation`, `ConversationMember` (index `ConversationMember_userId_joinedAt_idx`), `Message` (index `Message_conversationId_createdAt_id_idx`), `MessageOperation` (unique `(senderId, idempotencyKey)`), `ConversationOperation` (unique `(creatorId, idempotencyKey)`), and `OutboxEvent` (index `OutboxEvent_publishedAt_createdAt_idx`).
- **Expand/Contract**: Purely additive baseline.
- **Rollback**: Drop `OutboxEvent`, `ConversationOperation`, `MessageOperation`, `Message`, `ConversationMember`, `Conversation` only before production data exists.

### 2. `20261106110000_message-receipts`
- **Changes**: Creates `MessageReceipt` (`messageId` FK -> `Message(id) ON DELETE CASCADE`, `userId`, `deliveredAt`, `readAt`, PK `(messageId, userId)`, index `MessageReceipt_userId_readAt_idx`) and `MessageReceiptOperation` (unique `(readerId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "MessageReceiptOperation";
  DROP TABLE IF EXISTS "MessageReceipt";
  ```

### 3. `20261106120000_message-lifecycle`
- **Changes**: Drops `NOT NULL` on `Message.body`, adds `Message.editedAt` and `Message.unsentAt` (`TIMESTAMP(3)`), and creates `MessageEditOperation` and `MessageUnsendOperation`.
- **Expand/Contract**: Widening column constraint (`DROP NOT NULL`) + additive columns/tables; deploy readers handling `body IS NULL` (unsent messages) before enabling unsend writes.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "MessageUnsendOperation";
  DROP TABLE IF EXISTS "MessageEditOperation";
  ALTER TABLE "Message" DROP COLUMN IF EXISTS "unsentAt", DROP COLUMN IF EXISTS "editedAt";
  ```
  *(Restoring `ALTER COLUMN "body" SET NOT NULL` is only valid after backfilling `NULL` rows.)*

### 4. `20261106130000_message-reactions`
- **Changes**: Creates `MessageReaction` (`messageId` FK -> `Message(id) ON DELETE CASCADE`, `userId`, `emoji` `VARCHAR(16)`, `createdAt`, PK `(messageId, userId, emoji)`, index `MessageReaction_messageId_createdAt_idx`) and `MessageReactionOperation` (unique `(userId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "MessageReactionOperation";
  DROP TABLE IF EXISTS "MessageReaction";
  ```

### 5. `20261106140000_message-replies`
- **Changes**: Adds `Message.replyToMessageId` (`UUID`), index `Message_replyToMessageId_createdAt_id_idx`, and self-FK `Message_replyToMessageId_fkey` (`ON DELETE SET NULL ON UPDATE CASCADE`).
- **Expand/Contract**: Purely additive nullable FK.
- **Rollback**:
  ```sql
  ALTER TABLE "Message" DROP CONSTRAINT IF EXISTS "Message_replyToMessageId_fkey";
  DROP INDEX IF EXISTS "Message_replyToMessageId_createdAt_id_idx";
  ALTER TABLE "Message" DROP COLUMN IF EXISTS "replyToMessageId";
  ```

### 6. `20261106150000_conversation-preferences`
- **Changes**: Adds `ConversationMember.mutedAt` and `ConversationMember.archivedAt` (`TIMESTAMP(3)`) and creates `ConversationPreferenceOperation` (unique `(userId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "ConversationPreferenceOperation";
  ALTER TABLE "ConversationMember" DROP COLUMN IF EXISTS "archivedAt", DROP COLUMN IF EXISTS "mutedAt";
  ```

### 7. `20261106160000_vanish-messages`
- **Changes**: Adds `Message.vanishAt` (`TIMESTAMP(3)`) and index `Message_vanishAt_idx`.
- **Expand/Contract**: Purely additive nullable column.
- **Rollback**:
  ```sql
  DROP INDEX IF EXISTS "Message_vanishAt_idx";
  ALTER TABLE "Message" DROP COLUMN IF EXISTS "vanishAt";
  ```

### 8. `20261106170000_notification-inbox`
- **Changes**: Creates `Notification` (unique `(recipientId, groupKey)`, index `Notification_recipientId_latestEventAt_id_idx`) and `NotificationEventOperation` (unique `eventId`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "NotificationEventOperation";
  DROP TABLE IF EXISTS "Notification";
  ```

### 9. `20261106180000_notification-deliveries`
- **Changes**: Creates `NotificationDelivery` (`notificationId` FK -> `Notification(id) ON DELETE CASCADE`, `channel`, `status` default `'PENDING'`, `attempts`, `lastError`, `sentAt`, `createdAt`, `updatedAt`; unique `(notificationId, channel)`, index `NotificationDelivery_status_updatedAt_idx`).
- **Expand/Contract**: Purely additive expand; delivery channels gated by `ENABLE_NOTIFICATION_IN_APP`, `ENABLE_NOTIFICATION_EMAIL`, `ENABLE_NOTIFICATION_PUSH`.
- **Rollback**: Disable notification delivery flags, then:
  ```sql
  DROP TABLE IF EXISTS "NotificationDelivery";
  ```

### 10. `20261125110000_message_pins`
- **Changes**: Creates `MessagePin` (`messageId` PK/FK -> `Message(id) ON DELETE CASCADE`, `pinnedBy`, `pinnedAt`, index `MessagePin_pinnedBy_pinnedAt_idx`) and `MessagePinOperation` (unique `(userId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "MessagePinOperation";
  DROP TABLE IF EXISTS "MessagePin";
  ```

### 11. `20261125120000_message_requests`
- **Changes**: Creates `MessageRequest` (`id`, `conversationId` unique FK -> `Conversation(id) ON DELETE CASCADE`, `requesterId`, `recipientId`, `status` default `'PENDING'`, `createdAt`, `respondedAt`; indexes `MessageRequest_recipientId_status_createdAt_id_idx`, `MessageRequest_requesterId_createdAt_idx`) and `MessageRequestOperation` (unique `(userId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand.
- **Rollback**:
  ```sql
  DROP TABLE IF EXISTS "MessageRequestOperation";
  DROP TABLE IF EXISTS "MessageRequest";
  ```

### 12. `20261125130000_message_payload_partitions`
- **Changes**: Creates range-partitioned `MessagePayload` (`PARTITION BY RANGE ("createdAt")`) with `MessagePayload_2026_11`, `MessagePayload_2026_12`, and `MessagePayload_default`; indexes `MessagePayload_messageId_idx`; backfills existing `Message` bodies; installs PL/pgSQL trigger function `sync_message_payload()` and triggers `Message_payload_after_write` / `Message_payload_after_delete` on `Message`.
- **Expand/Contract**: Expand-phase dual-write shadow table kept synchronized via trigger while `Message.body` stays primary. Pre-create future monthly partitions before `2027-01-01` to avoid spillover into `MessagePayload_default`.
- **Rollback**:
  ```sql
  DROP TRIGGER IF EXISTS "Message_payload_after_delete" ON "Message";
  DROP TRIGGER IF EXISTS "Message_payload_after_write" ON "Message";
  DROP FUNCTION IF EXISTS sync_message_payload();
  DROP TABLE IF EXISTS "MessagePayload";
  ```

### 13. `20261126100000_attachments_stars_forward`
- **Changes**:
  - Adds `attachmentMediaId` (`UUID`), `attachmentType` (`VARCHAR(24)`), `linkPreviewUrl` (`TEXT`), `linkPreviewTitle` (`TEXT`), `linkPreviewDescription` (`TEXT`), and `forwardedFromMessageId` (`UUID`) to `Message`, with index `Message_forwardedFromMessageId_createdAt_id_idx` and self-FK `Message_forwardedFromMessageId_fkey` (`ON DELETE SET NULL ON UPDATE CASCADE`).
  - Creates `MessageStar` (`messageId` FK -> `Message(id) ON DELETE CASCADE`, `userId`, `starredAt`, PK `(messageId, userId)`, index `MessageStar_userId_starredAt_messageId_idx`) and `MessageStarOperation` (unique `(userId, idempotencyKey)`).
- **Expand/Contract**: Purely additive expand; SSRF-guarded link preview fetching gated behind `ENABLE_LINK_PREVIEWS`.
- **Rollback**: Set `ENABLE_LINK_PREVIEWS=false` and roll back service callers, then execute:
  ```sql
  DROP TABLE IF EXISTS "MessageStarOperation";
  DROP TABLE IF EXISTS "MessageStar";
  ALTER TABLE "Message" DROP CONSTRAINT IF EXISTS "Message_forwardedFromMessageId_fkey";
  DROP INDEX IF EXISTS "Message_forwardedFromMessageId_createdAt_id_idx";
  ALTER TABLE "Message"
    DROP COLUMN IF EXISTS "forwardedFromMessageId",
    DROP COLUMN IF EXISTS "linkPreviewDescription",
    DROP COLUMN IF EXISTS "linkPreviewTitle",
    DROP COLUMN IF EXISTS "linkPreviewUrl",
    DROP COLUMN IF EXISTS "attachmentType",
    DROP COLUMN IF EXISTS "attachmentMediaId";
  ```
