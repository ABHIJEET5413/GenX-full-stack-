import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface PackageManifest {
  name?: string;
  description?: string;
}

export interface RouteEntry {
  method: string;
  path: string;
  service: string;
}

export interface PrismaModel {
  name: string;
  fields: Array<{ name: string; type: string }>;
  indexes: string[];
}

const ignoredDirs = new Set(['node_modules', '.next', 'dist', '.git', 'prisma']);

export const readText = (filePath: string): string | undefined => {
  try {
    return readFileSync(filePath, 'utf8');
  } catch {
    return undefined;
  }
};

export const readJson = <T>(filePath: string): T | undefined => {
  const raw = readText(filePath);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
};

export const listSubdirs = (dirPath: string): string[] => {
  if (!existsSync(dirPath)) return [];
  try {
    return readdirSync(dirPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
};

export const walkFiles = (dirPath: string, predicate: (filePath: string) => boolean): string[] => {
  if (!existsSync(dirPath)) return [];
  const results: string[] = [];
  const stack = [dirPath];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    let entries;
    try {
      entries = readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!ignoredDirs.has(entry.name)) stack.push(join(current, entry.name));
      } else if (entry.isFile()) {
        const fullPath = join(current, entry.name);
        if (predicate(fullPath)) results.push(fullPath);
      }
    }
  }
  return results.sort();
};

export const listSourceTsFiles = (baseDir: string): string[] =>
  walkFiles(join(baseDir, 'src'), (filePath) => filePath.endsWith('.ts') && !filePath.endsWith('.test.ts'));

export const extractPort = (serviceDir: string): string | undefined => {
  for (const rel of ['src/config.ts', 'src/index.ts']) {
    const content = readText(join(serviceDir, rel));
    if (!content) continue;
    const configMatch = content.match(/\bPORT\b[^\n]*?\.default\(\s*(\d+)\s*\)/);
    if (configMatch?.[1]) return configMatch[1];
    const envMatch = content.match(/process\.env\.PORT\s*(?:\?\?|\|\|)\s*(\d+)/);
    if (envMatch?.[1]) return envMatch[1];
  }
  return undefined;
};

export const extractFlagsFromText = (content: string): string[] => {
  const matches = content.match(/\b(?:NEXT_PUBLIC_)?ENABLE_[A-Z0-9_]+\b/g) ?? [];
  return [...new Set(matches)].sort();
};

export const extractOutboxTopicsFromText = (content: string): { produced: string[]; consumed: string[] } => {
  const produced = new Set<string>();
  const consumed = new Set<string>();

  for (const line of content.split(/\r?\n/)) {
    const isCreate = /outboxEvent\.create\b/.test(line);
    const isQuery = /outboxEvent\.find\w*\b/.test(line);
    const literalTopics = [...line.matchAll(/['"]([a-z0-9-]+(?:\.[a-z0-9-]+)+\.v\d+)['"]/g)]
      .map((match) => match[1])
      .filter((topic): topic is string => Boolean(topic));
    const templateTopics = [...line.matchAll(/`([a-z0-9-]+\.[^`\r\n]+\.v\d+)`/g)]
      .map((match) => match[1])
      .filter((topic): topic is string => Boolean(topic));
    const topicLiterals = [...literalTopics, ...templateTopics];

    if (isQuery && !isCreate) {
      for (const topic of topicLiterals) consumed.add(topic);
      continue;
    }
    if (isCreate || /\btopic\s*:/.test(line)) {
      for (const topic of topicLiterals) produced.add(topic);
    }
  }

  return { produced: [...produced].sort(), consumed: [...consumed].sort() };
};

export const extractRoutesFromFile = (content: string, serviceName: string): RouteEntry[] => {
  const routes: RouteEntry[] = [];
  const seen = new Set<string>();
  const addRoute = (method: string, path: string) => {
    const upper = method.toUpperCase();
    const key = `${upper} ${path}`;
    if (seen.has(key)) return;
    seen.add(key);
    routes.push({ method: upper, path, service: serviceName });
  };

  const directRegex = /\b(?:app|server|fastify)\.(get|post|put|delete|patch|options|head)\(\s*['"`](\/[^'"`]+)['"`]/g;
  for (const match of content.matchAll(directRegex)) {
    if (match[1] && match[2]) addRoute(match[1], match[2]);
  }

  const objectRouteRegex = /\b(?:app|server|fastify)\.route\(\s*\{[^}]*?\bmethod\s*:\s*['"`]([A-Za-z]+)['"`][^}]*?\burl\s*:\s*['"`](\/[^'"`]+)['"`]/gs;
  for (const match of content.matchAll(objectRouteRegex)) {
    if (match[1] && match[2]) addRoute(match[1], match[2]);
  }

  const helperMethodMap = new Map<string, string>();
  const helperRegex = /\bconst\s+([A-Za-z0-9_]+)\s*=\s*\(\s*([A-Za-z0-9_]+)(?:\s*:\s*string)?[^\n]*=>\s*(?:app|server|fastify)\.(get|post|put|delete|patch|options|head)\(\s*\2\b/g;
  for (const match of content.matchAll(helperRegex)) {
    if (match[1] && match[3]) helperMethodMap.set(match[1], match[3]);
  }

  for (const [helperName, method] of helperMethodMap) {
    const callRegex = new RegExp(`\\b${helperName}\\(\\s*['"\`](\\/[^'"\`]+)['"\`]`, 'g');
    for (const match of content.matchAll(callRegex)) {
      if (match[1]) addRoute(method, match[1]);
    }
  }

  return routes;
};

export const parsePrismaSchema = (content: string): PrismaModel[] => {
  const models: PrismaModel[] = [];
  const modelRegex = /^model\s+(\w+)\s*\{([\s\S]*?)^\}/gm;

  for (const match of content.matchAll(modelRegex)) {
    const modelName = match[1];
    const body = match[2];
    if (!modelName || !body) continue;

    const fields: Array<{ name: string; type: string }> = [];
    const indexes: string[] = [];

    for (const rawLine of body.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('//')) continue;

      if (line.startsWith('@@index') || line.startsWith('@@unique') || line.startsWith('@@id')) {
        indexes.push(line);
        continue;
      }
      if (line.startsWith('@@')) continue;

      const fieldMatch = line.match(/^(\w+)\s+([^\s]+)/);
      if (fieldMatch?.[1] && fieldMatch[2]) {
        fields.push({ name: fieldMatch[1], type: fieldMatch[2] });
      }
    }

    models.push({ name: modelName, fields, indexes });
  }

  return models;
};

export const extractUsedComponents = (content: string): string[] => {
  const imported = new Set<string>();
  const importRegex = /import\s+\{([^}]+)\}\s+from\s+['"][^'"]*components\/[^'"]+['"]/g;
  for (const match of content.matchAll(importRegex)) {
    for (const raw of match[1]?.split(',') ?? []) {
      const cleaned = raw.trim().replace(/\s+as\s+\w+$/, '');
      if (cleaned) imported.add(cleaned);
    }
  }

  const jsxTags = new Set<string>();
  for (const match of content.matchAll(/<([A-Z][A-Za-z0-9_]*)\b/g)) {
    if (match[1]) jsxTags.add(match[1]);
  }

  return [...new Set([...imported, ...jsxTags])].sort();
};
