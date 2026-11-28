import { describe, expect, it } from 'vitest';
import {
  resolveFollowButtonClickIntent,
  resolveFollowButtonLabelKey,
} from './follow-button';

describe('FollowButton state and click intent helpers', () => {
  it('resolves Instagram-style labels from server follow state and followsMe', () => {
    expect(resolveFollowButtonLabelKey('NONE', false)).toBe('profileV2.follow');
    expect(resolveFollowButtonLabelKey('NONE', true)).toBe('profileV2.followBack');
    expect(resolveFollowButtonLabelKey('PENDING', false)).toBe('profileV2.requested');
    expect(resolveFollowButtonLabelKey('PENDING', true)).toBe('profileV2.requested');
    expect(resolveFollowButtonLabelKey('FOLLOWING', false)).toBe('profileV2.following');
    expect(resolveFollowButtonLabelKey('FOLLOWING', true)).toBe('profileV2.following');
  });

  it('requires confirmation dialogs for Requested cancellation and private unfollow', () => {
    expect(resolveFollowButtonClickIntent('NONE', 'button', true)).toBe('follow');
    expect(resolveFollowButtonClickIntent('PENDING', 'button', true)).toBe('confirm-cancel-request');
    expect(resolveFollowButtonClickIntent('PENDING', 'profile', false)).toBe('confirm-cancel-request');
    expect(resolveFollowButtonClickIntent('FOLLOWING', 'profile', true)).toBe('toggle-profile-menu');
    expect(resolveFollowButtonClickIntent('FOLLOWING', 'button', true)).toBe('confirm-unfollow-private');
    expect(resolveFollowButtonClickIntent('FOLLOWING', 'button', false)).toBe('unfollow-direct');
  });
});
