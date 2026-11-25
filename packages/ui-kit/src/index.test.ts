import { describe, expect, it } from 'vitest';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Spinner,
  Tabs,
  ThemeProvider,
  ToastProvider,
  fontSize,
  radius,
  spacing,
  themeTokens,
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
      'line',
      'ink',
      'muted',
      'accent',
      'cream',
      'error',
      'success',
      'warning',
    ];

    expect(Object.keys(themeTokens).sort()).toEqual([...concreteThemes].sort());

    for (const theme of concreteThemes) {
      const tokens = themeTokens[theme];
      expect(tokens).toBeDefined();
      for (const token of requiredTokens) {
        expect(typeof tokens[token]).toBe('string');
        expect(tokens[token].length).toBeGreaterThan(0);
      }
    }
  });

  it('defines non-empty spacing, radius, fontSize, and zIndex scales', () => {
    expect(Array.isArray(spacing)).toBe(true);
    expect(spacing.length).toBeGreaterThan(0);

    expect(Object.keys(radius).length).toBeGreaterThan(0);
    expect(Object.keys(fontSize).length).toBeGreaterThan(0);
    expect(Object.keys(zIndex).length).toBeGreaterThan(0);
  });

  it('exports all components and hooks', () => {
    const functionExports = {
      ThemeProvider,
      useTheme,
      Button,
      Avatar,
      Card,
      Badge,
      Modal,
      ToastProvider,
      useToast,
      Spinner,
      Tabs,
    };

    for (const [name, exported] of Object.entries(functionExports)) {
      expect(typeof exported, `${name} should be exported as a function`).toBe('function');
    }

    // Input is wrapped in React.forwardRef, which produces an object with a render function.
    expect(Input).toBeDefined();
    expect(typeof Input).toBe('object');
    expect(Input).toHaveProperty('$$typeof', Symbol.for('react.forward_ref'));
    expect(typeof (Input as unknown as { render: unknown }).render).toBe('function');
  });
});
