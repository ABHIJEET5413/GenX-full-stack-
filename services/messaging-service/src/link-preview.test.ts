import { describe, expect, it, vi } from 'vitest';
import {
  assertSafePreviewUrl,
  extractHtmlMetadata,
  LinkPreviewDisabledError,
  LinkPreviewFetcher,
  LinkPreviewFetchError,
  UnsafeLinkPreviewError,
} from './link-preview.js';

describe('link preview SSRF guard and fetcher', () => {
  it('blocks non-HTTP schemes, localhost, internal hosts, and private/metadata IP ranges', () => {
    const blockedUrls = [
      'file:///etc/passwd',
      'ftp://example.com/file',
      'gopher://127.0.0.1:6379/_INFO',
      'javascript:alert(1)',
      'data:text/html,<h1>hi</h1>',
      'http://localhost/admin',
      'https://api.localhost:3000/secret',
      'http://localhost./health',
      'http://localhost.localdomain/',
      'http://metadata.google.internal/computeMetadata/v1/',
      'http://service.internal/metrics',
      'http://printer.local/',
      'http://127.0.0.1:8080',
      'http://127.255.0.1/',
      'http://2130706433/',
      'http://0x7f000001/',
      'http://0.0.0.0:3000',
      'http://10.0.0.1/',
      'http://172.16.0.1/',
      'http://172.31.255.254/',
      'http://192.168.1.1/',
      'http://169.254.169.254/latest/meta-data/',
      'http://100.64.0.1/',
      'http://[::1]:8080/',
      'http://[::]/',
      'http://[fc00::1]/',
      'http://[fd12:3456:789a::1]/',
      'http://[fe80::1]/',
      'http://[::ffff:127.0.0.1]/',
      'http://[::ffff:169.254.169.254]/',
      'http://[::ffff:10.0.0.1]/',
      'https://user:secret@example.com/path',
    ];

    for (const url of blockedUrls) {
      expect(() => assertSafePreviewUrl(url), `expected ${url} to be blocked`).toThrow(UnsafeLinkPreviewError);
    }
  });

  it('allows public HTTP and HTTPS URLs and non-private IP addresses', () => {
    const allowedUrls = [
      'https://example.com/article',
      'http://93.184.216.34/page',
      'https://172.32.0.1/public',
      'https://192.169.1.1/public',
      'https://[2606:4700:4700::1111]/',
    ];

    for (const url of allowedUrls) {
      expect(assertSafePreviewUrl(url).toString()).toBe(url);
    }
  });

  it('blocks hostnames whose DNS resolution points to private or metadata IPs', async () => {
    const fetchFn = vi.fn<typeof fetch>();
    const fetcher = new LinkPreviewFetcher({
      enabled: true,
      fetchFn,
      lookup: async () => ['169.254.169.254'],
    });

    await expect(fetcher.fetch('https://rebind.example.com/')).rejects.toBeInstanceOf(UnsafeLinkPreviewError);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('stays disabled when ENABLE_LINK_PREVIEWS is not true', async () => {
    const fetchFn = vi.fn<typeof fetch>();
    const fetcher = new LinkPreviewFetcher({ enabled: false, fetchFn });

    await expect(fetcher.fetch('https://example.com/post')).rejects.toBeInstanceOf(LinkPreviewDisabledError);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('extracts title and meta description from HTML', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <title>GenX &amp; Friends &mdash; Launch</title>
          <meta content="Privacy-aware &quot;social&quot; platform" name='description' />
        </head>
        <body>Hello</body>
      </html>
    `;
    expect(extractHtmlMetadata(html)).toEqual({
      title: 'GenX & Friends &mdash; Launch',
      description: 'Privacy-aware "social" platform',
    });

    expect(
      extractHtmlMetadata('<meta property="og:title" content="OG Title"><meta property="og:description" content="OG Desc">'),
    ).toEqual({
      title: 'OG Title',
      description: 'OG Desc',
    });
  });

  it('follows safe public redirects and blocks unsafe redirect targets', async () => {
    const safeFetch = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(null, { status: 302, headers: { location: 'https://cdn.example.org/final' } }),
      )
      .mockResolvedValueOnce(
        new Response('<html><head><title>Final Page</title><meta name="description" content="Loaded safely"></head></html>', {
          status: 200,
          headers: { 'content-type': 'text/html; charset=utf-8' },
        }),
      );

    const safeFetcher = new LinkPreviewFetcher({ enabled: true, fetchFn: safeFetch });
    await expect(safeFetcher.fetch('https://example.com/start')).resolves.toEqual({
      url: 'https://cdn.example.org/final',
      title: 'Final Page',
      description: 'Loaded safely',
    });
    expect(safeFetch).toHaveBeenCalledTimes(2);

    const unsafeRedirectFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(null, { status: 301, headers: { location: 'http://169.254.169.254/latest/meta-data/' } }),
    );
    const unsafeFetcher = new LinkPreviewFetcher({ enabled: true, fetchFn: unsafeRedirectFetch });
    await expect(unsafeFetcher.fetch('https://example.com/evil-redirect')).rejects.toBeInstanceOf(UnsafeLinkPreviewError);
    expect(unsafeRedirectFetch).toHaveBeenCalledTimes(1);
  });

  it('aborts slow upstream responses using the configured timeout', async () => {
    const slowFetch: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('Aborted due to timeout')));
      });
    const fetcher = new LinkPreviewFetcher({ enabled: true, timeoutMs: 15, fetchFn: slowFetch });

    await expect(fetcher.fetch('https://example.com/slow')).rejects.toBeInstanceOf(LinkPreviewFetchError);
  });
});
