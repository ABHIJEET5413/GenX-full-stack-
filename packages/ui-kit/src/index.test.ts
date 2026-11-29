import { describe, expect, it } from 'vitest';
import {
  ActionMenu,
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  Input,
  MediaViewer,
  Modal,
  PostCardSkeleton,
  Sheet,
  Skeleton,
  Spinner,
  StoryTraySkeleton,
  Switch,
  Tabs,
  ThemeProvider,
  ToastProvider,
  elevation,
  fontSize,
  motion,
  radius,
  spacing,
  themeTokens,
  themeTokensToCssVars,
  typography,
  useTheme,
  useToast,
  zIndex,
  type Theme,
  type ThemeTokens,
} from './index';

describe('@genx/ui-kit', () => {
  it('defines all 5 themes and required color tokens for concrete themes', () => {
    const allThemes: readonly Theme[] = ['dark', 'neon', 'cyberpunk', 'light', 'system'];
    expect(allThemes).toHaveLength(5);

    const concreteThemes: readonly Exclude<Theme, 'system'>[] = [
      'dark',
      'neon',
      'cyberpunk',
      'light',
    ];
    const requiredTokens: readonly (keyof ThemeTokens)[] = [
      'bg',
      'surface',
      'surfaceElevated',
      'surfaceHover',
      'surfaceGlass',
      'line',
      'lineSubtle',
      'ink',
      'inkSecondary',
      'muted',
      'accent',
      'accentHover',
      'accentSoft',
      'accentInk',
      'cream',
      'error',
      'success',
      'warning',
      'ringUnseen',
      'ringSeen',
      'ringCloseFriends',
      'shadowSm',
      'shadowMd',
      'shadowLg',
      'shadowModal',
    ];

    expect(Object.keys(themeTokens).sort()).toEqual([...concreteThemes].sort());

    for (const theme of concreteThemes) {
      const tokens = themeTokens[theme];
      expect(tokens).toBeDefined();
      for (const token of requiredTokens) {
        expect(typeof tokens[token]).toBe('string');
        expect(tokens[token].length).toBeGreaterThan(0);
      }
      const cssVars = themeTokensToCssVars(tokens);
      expect(cssVars['--bg']).toBe(tokens.bg);
      expect(cssVars['--accent']).toBe(tokens.accent);
    }
  });

  it('defines spacing, radius, typography, motion, elevation, and zIndex scales', () => {
    expect(Array.isArray(spacing)).toBe(true);
    expect(spacing.length).toBeGreaterThan(0);
    expect(Object.keys(radius).length).toBeGreaterThan(0);
    expect(Object.keys(fontSize).length).toBeGreaterThan(0);
    expect(Object.keys(typography.typeScale).length).toBeGreaterThan(0);
    expect(Object.keys(motion.durations).length).toBeGreaterThan(0);
    expect(Object.keys(elevation).length).toBeGreaterThan(0);
    expect(Object.keys(zIndex).length).toBeGreaterThan(0);
  });

  it('exports all components and hooks', () => {
    const functionExports = {
      ThemeProvider,
      useTheme,
      Button,
      IconButton,
      Avatar,
      Card,
      Badge,
      Modal,
      Sheet,
      ActionMenu,
      Switch,
      ToastProvider,
      useToast,
      Spinner,
      Skeleton,
      StoryTraySkeleton,
      PostCardSkeleton,
      EmptyState,
      MediaViewer,
      Tabs,
    };

    for (const [name, exported] of Object.entries(functionExports)) {
      expect(typeof exported, `${name} should be exported as a function`).toBe('function');
    }

    expect(Input).toBeDefined();
    expect(typeof Input).toBe('object');
    expect(Input).toHaveProperty('$$typeof', Symbol.for('react.forward_ref'));
    expect(typeof (Input as unknown as { render: unknown }).render).toBe('function');
  });
});
