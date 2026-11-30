export function isOfflineError(error: unknown): boolean {
  const code = error instanceof Error ? error.message : '';
  return code === 'OFFLINE' || code === 'UPLOAD_OFFLINE' || (typeof navigator !== 'undefined' && !navigator.onLine);
}

export function formatApiError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const code = error instanceof Error ? error.message : 'REQUEST_FAILED';
  switch (code) {
    case 'SIGN_IN_REQUIRED':
    case 'UNAUTHENTICATED':
      return 'Sign in to continue on GenX.';
    case 'ANONYMOUS_SESSION_EXPIRED':
    case 'ANONYMOUS_EXPIRED':
      return 'Your 24h guest session has expired. Create an account or sign in to continue.';
    case 'NORMAL_ACCOUNT_REQUIRED':
      return 'Complete your account to unlock this feature.';
    case 'INVALID_CREDENTIALS':
      return 'Invalid credentials.';
    case 'RATE_LIMITED':
      return 'Too many attempts. Please wait a bit before trying again.';
    case 'FOLLOW_RATE_LIMITED':
      return 'You\u2019re following too fast. Please wait a bit before trying again.';
    case 'FOLLOW_REQUEST_LIMIT':
      return 'You\u2019ve reached the limit for follow requests to this account.';
    case 'SELF_FOLLOW_NOT_ALLOWED':
      return 'You cannot follow yourself.';
    case 'PRIVACY_SYNC_FAILED':
      return 'Could not update account privacy right now. Please try again.';
    case 'ACCOUNT_EXISTS':
    case 'USERNAME_TAKEN':
      return 'That username or email is already in use.';
    case 'SERVER_WAKING_UP':
    case 'AUTH_SERVICE_UNAVAILABLE':
      return 'GenX servers are waking up from sleep. Wait a few seconds and try again.';
    case 'OFFLINE':
    case 'UPLOAD_OFFLINE':
      return 'GenX is unreachable. Check your connection and try again.';
    case 'FEED_READ_MODEL_DISABLED':
      return 'The live feed is temporarily unavailable.';
    case 'PROFILE_NOT_FOUND':
    case 'PROFILE_UNAVAILABLE':
      return 'Sorry, this page isn\u2019t available.';
    case 'PRIVATE_ACCOUNT':
      return 'This account is private.';
    case 'USERNAME_CHANGE_LIMIT':
      return 'You can only change your username twice every 14 days.';
    case 'INVALID_IMAGE_FORMAT':
    case 'INVALID_IMAGE_UPLOAD':
      return 'Please choose a valid JPG, PNG, or WebP image (max 5 MB).';
    case 'AVATAR_FILE_REQUIRED':
      return 'Choose an image file to upload.';
    case 'MEDIA_STORAGE_UNAVAILABLE':
      return 'Media storage is temporarily unavailable.';
    case 'POST_NOT_FOUND':
      return 'This post could not be found or is unavailable.';
    case 'INVALID_REEL_MEDIA':
      return 'Reels require a valid MP4 video file.';
    case 'MEDIA_NOT_READY':
      return 'Upload your media cleanly before publishing.';
    case 'UPLOAD_FAILED':
      return 'Media upload failed. Check your connection and try again.';
    case 'COLLECTION_SERVICE_UNAVAILABLE':
      return 'Collections are temporarily unavailable.';
    case 'NOTIFICATION_SERVICE_UNAVAILABLE':
      return 'Notifications are temporarily unavailable.';
    case 'LINK_PREVIEW_DISABLED':
      return 'Link previews are currently disabled.';
    case 'UNSAFE_LINK_PREVIEW_URL':
      return 'That URL cannot be previewed for safety reasons.';
    case 'RELATIONSHIP_BLOCKED':
      return 'Interaction is blocked by relationship settings.';
    case 'MESSAGE_REQUEST_PENDING':
      return 'This message request must be accepted before sending messages.';
    case 'SECOND_FACTOR_REQUIRED':
      return 'Enter your 6-digit authenticator code to continue.';
    default:
      return fallback;
  }
}

export function shortUserId(userId: string): string {
  return `@${userId.slice(0, 8)}`;
}
