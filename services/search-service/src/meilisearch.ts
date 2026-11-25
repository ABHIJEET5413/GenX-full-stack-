import type { SearchDoc, SearchDocType, SearchQueryType, UpsertSearchDoc } from './repository.js';

type FetchExecutor = (url: string, init: RequestInit) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

const docTypesFor = (type: SearchQueryType): SearchDocType[] | undefined => {
  if (type === 'USERS') return ['USER'];
  if (type === 'HASHTAGS') return ['HASHTAG'];
  if (type === 'POSTS') return ['POST', 'REEL'];
  return undefined;
};

export class MeilisearchClient {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey?: string,
    private readonly execute: FetchExecutor = (url, init) => fetch(url, init),
    private readonly indexName = 'genx_discovery',
  ) {}

  private headers(): Record<string, string> {
    return {
      'content-type': 'application/json',
      ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
    };
  }

  async isHealthy(): Promise<boolean> {
    try {
      const res = await this.execute(`${this.baseUrl}/health`, { method: 'GET', headers: this.headers() });
      return res.ok;
    } catch { return false; }
  }

  async upsertDocuments(docs: Array<UpsertSearchDoc & { id: string }>): Promise<void> {
    const res = await this.execute(`${this.baseUrl}/indexes/${this.indexName}/documents`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(docs.map((d) => ({
        id: d.id,
        entityId: d.entityId,
        type: d.type,
        title: d.title,
        subtitle: d.subtitle ?? null,
        tags: d.tags ?? [],
        score: d.score ?? 0,
        createdAt: (d.sourceCreatedAt ?? new Date()).toISOString(),
      }))),
    });
    if (!res.ok) throw new Error(`MEILISEARCH_INDEX_FAILED_${res.status}`);
  }

  async search(query: string, type: SearchQueryType, limit: number): Promise<SearchDoc[]> {
    const allowed = docTypesFor(type);
    const filter = allowed ? allowed.map((t) => `type = "${t}"`).join(' OR ') : undefined;
    const res = await this.execute(`${this.baseUrl}/indexes/${this.indexName}/search`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ q: query, limit, ...(filter ? { filter } : {}) }),
    });
    if (!res.ok) throw new Error(`MEILISEARCH_QUERY_FAILED_${res.status}`);
    const data = (await res.json()) as { hits?: Array<Record<string, unknown>> };
    return (data.hits ?? []).map((hit) => ({
      id: String(hit['id'] ?? ''),
      entityId: String(hit['entityId'] ?? ''),
      type: (hit['type'] as SearchDocType) ?? 'POST',
      title: String(hit['title'] ?? ''),
      subtitle: typeof hit['subtitle'] === 'string' ? hit['subtitle'] : null,
      tags: Array.isArray(hit['tags']) ? hit['tags'].map(String) : [],
      score: typeof hit['score'] === 'number' ? hit['score'] : 0,
      createdAt: typeof hit['createdAt'] === 'string' ? new Date(hit['createdAt']) : new Date(),
    }));
  }
}
