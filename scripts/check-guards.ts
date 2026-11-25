import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

interface Violation {
  readonly file: string;
  readonly line?: number;
  readonly detail: string;
}

interface GuardCheckResult {
  readonly id: string;
  readonly description: string;
  readonly passed: boolean;
  readonly violations: readonly Violation[];
}

const IGNORED_DIRS = new Set(['node_modules', 'dist', '.next', '.git', 'generated']);
const root = process.cwd();

function toPosixRelative(filePath: string): string {
  return relative(root, filePath).split(sep).join('/');
}

function walkFiles(dir: string, predicate: (filePath: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      results.push(...walkFiles(join(dir, entry.name), predicate));
    } else if (entry.isFile()) {
      const fullPath = join(dir, entry.name);
      if (predicate(fullPath)) results.push(fullPath);
    }
  }
  return results;
}

function listServiceDirs(): string[] {
  const servicesRoot = join(root, 'services');
  if (!existsSync(servicesRoot)) return [];
  return readdirSync(servicesRoot)
    .map((name) => join(servicesRoot, name))
    .filter((fullPath) => statSync(fullPath).isDirectory());
}

function collectAppAndServiceTsFiles(): string[] {
  const isSourceTs = (filePath: string): boolean =>
    (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) &&
    !filePath.endsWith('.test.ts') &&
    !filePath.endsWith('.test.tsx') &&
    !filePath.endsWith('.d.ts');

  return [
    ...walkFiles(join(root, 'apps'), isSourceTs),
    ...walkFiles(join(root, 'services'), isSourceTs),
  ];
}

function findLineMatches(files: readonly string[], pattern: RegExp): Violation[] {
  const violations: Violation[] = [];
  for (const filePath of files) {
    const content = readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      if (pattern.test(line)) {
        violations.push({
          file: toPosixRelative(filePath),
          line: i + 1,
          detail: line.trim(),
        });
      }
    }
  }
  return violations;
}

function checkNoPrismaDbPush(): GuardCheckResult {
  const candidates: string[] = [];
  const rootPkg = join(root, 'package.json');
  if (existsSync(rootPkg)) candidates.push(rootPkg);

  candidates.push(
    ...walkFiles(join(root, 'apps'), (p) => p.endsWith('package.json')),
    ...walkFiles(join(root, 'packages'), (p) => p.endsWith('package.json')),
    ...walkFiles(join(root, 'services'), (p) => p.endsWith('package.json')),
    ...walkFiles(
      join(root, 'scripts'),
      (p) => toPosixRelative(p) !== 'scripts/check-guards.ts',
    ),
    ...walkFiles(join(root, '.github'), () => true),
  );

  const violations = findLineMatches(candidates, /\bprisma\s+db\s+push\b/);
  return {
    id: 'no-prisma-db-push',
    description: 'No `prisma db push` in package.json, scripts/, or .github/',
    passed: violations.length === 0,
    violations,
  };
}

function checkNoExplicitAny(tsFiles: readonly string[]): GuardCheckResult {
  const violations = findLineMatches(tsFiles, /(?::\s*any\b|\bas\s+any\b)/);
  return {
    id: 'no-explicit-any',
    description: 'No explicit `: any` or `as any` in apps/ and services/ TS files',
    passed: violations.length === 0,
    violations,
  };
}

function checkNoLocalUploadWrites(tsFiles: readonly string[]): GuardCheckResult {
  const violations: Violation[] = [];
  const fsWritePattern = /\b(?:fs(?:\.promises)?\.)?(?:writeFile(?:Sync)?|createWriteStream)\b/;
  const uploadTargetPattern = /(?:uploads?|media[-_]?dir|local[-_]?storage)/i;

  for (const filePath of tsFiles) {
    const rel = toPosixRelative(filePath);
    const content = readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    const isUploadFile = /upload/i.test(rel);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      if (!fsWritePattern.test(line)) continue;
      if (isUploadFile || uploadTargetPattern.test(line)) {
        violations.push({
          file: rel,
          line: i + 1,
          detail: line.trim(),
        });
      }
    }
  }

  return {
    id: 'no-local-upload-writes',
    description: 'No fs.writeFile / createWriteStream targeting upload directories',
    passed: violations.length === 0,
    violations,
  };
}

function checkNoOffsetPagination(tsFiles: readonly string[]): GuardCheckResult {
  const violations = findLineMatches(tsFiles, /\b(?:offset|skip)\s*:/);
  return {
    id: 'no-offset-pagination',
    description: 'No `offset:` or `skip:` pagination in repository queries',
    passed: violations.length === 0,
    violations,
  };
}

function checkServiceHealthProbes(): GuardCheckResult {
  const violations: Violation[] = [];
  for (const serviceDir of listServiceDirs()) {
    const appFile = join(serviceDir, 'src', 'app.ts');
    const rel = toPosixRelative(appFile);
    if (!existsSync(appFile)) {
      violations.push({ file: rel, detail: 'Missing src/app.ts' });
      continue;
    }
    const content = readFileSync(appFile, 'utf8');
    if (!content.includes('/health/live')) {
      violations.push({ file: rel, detail: 'Missing /health/live route' });
    }
    if (!content.includes('/health/ready')) {
      violations.push({ file: rel, detail: 'Missing /health/ready route' });
    }
  }

  return {
    id: 'service-health-probes',
    description: 'Every service in services/*/src/app.ts defines /health/live and /health/ready',
    passed: violations.length === 0,
    violations,
  };
}

function main(): void {
  const tsFiles = collectAppAndServiceTsFiles();
  const checks: readonly GuardCheckResult[] = [
    checkNoPrismaDbPush(),
    checkNoExplicitAny(tsFiles),
    checkNoLocalUploadWrites(tsFiles),
    checkNoOffsetPagination(tsFiles),
    checkServiceHealthProbes(),
  ];

  console.log(`GenX Architectural Guard Check (scanned ${tsFiles.length} TS source files)\n`);

  let failedCount = 0;
  for (const check of checks) {
    const status = check.passed ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${check.id} — ${check.description}`);
    if (!check.passed) {
      failedCount += 1;
      for (const v of check.violations) {
        const location = v.line !== undefined ? `${v.file}:${v.line}` : v.file;
        console.log(`       -> ${location}: ${v.detail}`);
      }
    }
  }

  console.log('');
  if (failedCount > 0) {
    console.error(`Guard check failed: ${failedCount} of ${checks.length} checks reported violations.`);
    process.exit(1);
  }
  console.log(`All ${checks.length} architectural guard checks passed.`);
}

main();
