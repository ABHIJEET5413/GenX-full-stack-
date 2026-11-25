/**
 * Provider interface for resolving feature flag states.
 */
export interface FeatureFlagProvider {
  isEnabled(flag: string, context?: Record<string, string>): boolean | Promise<boolean>;
}

/**
 * Resolves feature flags from environment variables (`ENABLE_<FLAG>`).
 */
export class EnvFeatureFlagProvider implements FeatureFlagProvider {
  private readonly env: Record<string, string | undefined>;

  constructor(env?: Record<string, string | undefined>) {
    if (env !== undefined) {
      this.env = env;
    } else {
      const globalProcess = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
      this.env = globalProcess?.env ?? {};
    }
  }

  isEnabled(flag: string, _context?: Record<string, string>): boolean {
    const key = `ENABLE_${flag.toUpperCase().replace(/\./g, '_')}`;
    return this.env[key] === 'true';
  }
}

/**
 * High-level feature flag evaluator and execution gate.
 */
export class FeatureFlags {
  constructor(private readonly provider: FeatureFlagProvider) {}

  async isEnabled(flag: string, context?: Record<string, string>): Promise<boolean> {
    return context !== undefined
      ? this.provider.isEnabled(flag, context)
      : this.provider.isEnabled(flag);
  }

  async requireEnabled(flag: string, context?: Record<string, string>): Promise<void> {
    if (!(await this.isEnabled(flag, context))) {
      throw new Error(`Feature flag "${flag}" is disabled`);
    }
  }

  gate<T>(flag: string, fn: () => T | Promise<T>, fallback: T): Promise<T>;
  gate<T>(flag: string, fn: () => T | Promise<T>): Promise<T | undefined>;
  async gate<T>(flag: string, fn: () => T | Promise<T>, fallback?: T): Promise<T | undefined> {
    if (await this.isEnabled(flag)) {
      return fn();
    }
    return fallback;
  }
}

/**
 * Creates a FeatureFlags instance using the given provider or EnvFeatureFlagProvider.
 */
export function createFeatureFlags(provider?: FeatureFlagProvider): FeatureFlags {
  return new FeatureFlags(provider ?? new EnvFeatureFlagProvider());
}
