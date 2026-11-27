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
      return 'Your 24h guest session has expired. Create an account or sign in to continue.';
    case 'NORMAL_ACCOUNT_REQUIRED':
      return 'Complete your account to unlock this feature.';
    case 'INVALID_CREDENTIALS':
      return 'Invalid credentials.';
    case 'EMAIL_NOT_VERIFIED':
      return 'Verify your email with the 6-digit OTP before signing in.';
    case 'OTP_INVALID':
      return 'Invalid 6-digit verification code.';
    case 'OTP_EXPIRED':
      return 'Verification code expired. Request a new code.';
    case 'OTP_MAX_ATTEMPTS':
      return 'Too many wrong attempts. Request a new verification code.';
    case 'OTP_RESEND_COOLDOWN':
      return 'Please wait 60 seconds before requesting another verification code.';
    case 'CAPTCHA_REQUIRED':
    case 'CAPTCHA_FAILED':
      return 'Please complete the CAPTCHA verification check.';
    case 'RATE_LIMITED':
      return 'Too many attempts. Please wait a bit before trying again.';
    case 'ACCOUNT_EXISTS':
      return 'That username or email is already in use.';
    case 'DOB_REQUIRED':
      return 'Date of birth (13+) is required to finish setting up your account.';
    case 'OFFLINE':
    case 'UPLOAD_OFFLINE':
      return 'GenX is unreachable. Check your connection and try again.';
    case 'FEED_READ_MODEL_DISABLED':
      return 'The live feed is temporarily unavailable.';
    case 'PROFILE_NOT_FOUND':
      return 'Profile not found. Set up your GenX profile to continue.';
    case 'POST_NOT_FOUND':
      return 'This post could not be found or is unavailable.';
    case 'COLLECTION_SERVICE_UNAVAILABLE':
      return 'Collections are temporarily unavailable.';
    case 'WEBAUTHN_UNAVAILABLE':
      return 'Passkey authentication is not enabled on this server yet.';
    case 'OAUTH_UNAVAILABLE':
      return 'OAuth sign-in is not configured on this server yet.';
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
