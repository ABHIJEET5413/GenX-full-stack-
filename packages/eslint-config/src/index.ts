/** Severity levels supported by ESLint and GenX architectural guard rules. */
export type RuleSeverity = 'off' | 'warn' | 'error';

/** Architectural guard domains documented in docs/GUARDS.md. */
export type GuardCategory =
  | 'type-safety'
  | 'storage'
  | 'pagination'
  | 'database'
  | 'health'
  | 'state';

/** Structured metadata describing a single lint or architectural guard rule. */
export interface LintRuleMetadata {
  readonly id: string;
  readonly severity: RuleSeverity;
  readonly category: GuardCategory;
  readonly description: string;
  readonly rationale: string;
  readonly bannedPatterns: readonly string[];
}

/** ESLint-compatible rule entry value. */
export type EslintRuleValue = RuleSeverity | readonly [RuleSeverity, ...unknown[]];

/** Recommended ESLint configuration metadata exported by @genx/eslint-config. */
export interface RecommendedLintConfig {
  readonly name: string;
  readonly rules: Readonly<Record<string, EslintRuleValue>>;
  readonly guardRules: readonly LintRuleMetadata[];
}

/** Core GenX architectural guard rule metadata. */
export const architecturalGuards: readonly LintRuleMetadata[] = [
  {
    id: '@typescript-eslint/no-explicit-any',
    severity: 'error',
    category: 'type-safety',
    description: 'Disallow explicit `: any` type annotations and `as any` assertions.',
    rationale: 'Strict TypeScript prevents silent runtime type holes across service boundaries.',
    bannedPatterns: [': any', 'as any'],
  },
  {
    id: 'genx/no-local-upload-write',
    severity: 'error',
    category: 'storage',
    description:
      'Ban fs.writeFile, fs.writeFileSync, fs.promises.writeFile, and fs.createWriteStream in upload handlers or upload directories.',
    rationale: 'All media uploads must go through presigned object storage, never local disk.',
    bannedPatterns: ['fs.writeFile', 'fs.writeFileSync', 'fs.promises.writeFile', 'createWriteStream'],
  },
  {
    id: 'genx/no-offset-pagination',
    severity: 'error',
    category: 'pagination',
    description:
      'Ban offset, skip, and page query parameters or repository pagination fields; require keyset cursor pagination.',
    rationale: 'Offset pagination degrades at scale and causes duplicate/skipped feed items.',
    bannedPatterns: ['offset', 'skip', 'page'],
  },
  {
    id: 'genx/no-prisma-db-push',
    severity: 'error',
    category: 'database',
    description: 'Ban `prisma db push` in scripts, package manifests, and CI workflows.',
    rationale: 'Schema changes must use versioned Prisma migrations.',
    bannedPatterns: ['prisma db push'],
  },
  {
    id: 'genx/require-health-probes',
    severity: 'error',
    category: 'health',
    description: 'Require every service app entrypoint to expose /health/live and /health/ready.',
    rationale: 'Orchestrators and probes rely on uniform liveness and readiness endpoints.',
    bannedPatterns: [],
  },
] as const;

/** ESLint rule map derived from GenX architectural standards. */
export const recommendedRules: Readonly<Record<string, EslintRuleValue>> = {
  '@typescript-eslint/no-explicit-any': 'error',
  'genx/no-local-upload-write': 'error',
  'genx/no-offset-pagination': 'error',
  'genx/no-prisma-db-push': 'error',
  'genx/require-health-probes': 'error',
  'no-restricted-syntax': [
    'error',
    {
      selector:
        "CallExpression[callee.object.name='fs'][callee.property.name=/^(writeFile|writeFileSync|createWriteStream)$/]",
      message:
        'Local filesystem writes (fs.writeFile / fs.createWriteStream) are banned in upload handlers; use object storage.',
    },
    {
      selector: "Property[key.name=/^(offset|skip|page)$/]",
      message:
        'Offset/page pagination params are banned; use keyset cursor pagination from @genx/cursor.',
    },
  ],
} as const;

/** Recommended GenX ESLint configuration metadata bundle. */
export const recommendedConfig: RecommendedLintConfig = {
  name: '@genx/eslint-config/recommended',
  rules: recommendedRules,
  guardRules: architecturalGuards,
};

/** Look up guard metadata by rule id. */
export function getGuardRule(ruleId: string): LintRuleMetadata | undefined {
  return architecturalGuards.find((rule) => rule.id === ruleId);
}

export default recommendedConfig;
