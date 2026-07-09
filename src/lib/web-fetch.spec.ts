import axios from 'axios';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WebFetcher } from './web-fetch.js';

vi.mock('axios');

describe('WebFetcher', () => {
  let fetcher: WebFetcher;

  beforeEach(() => {
    fetcher = new WebFetcher();
    vi.resetAllMocks();
  });

  it('should fetch and convert HTML to Markdown', async () => {
    const mockHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Test Article</title>
          <meta property="og:site_name" content="Test Site">
          <meta name="description" content="An excerpt of the test article.">
        </head>
        <body>
          <header>
            <h1>Test Article</h1>
          </header>
          <div class="main-content" id="content">
            <p>This is a <strong>bold</strong> statement.</p>
            <ul>
              <li>Item 1</li>
              <li>Item 2</li>
            </ul>
            <a href="https://example.com/link">A link</a>
            <p>Some more text to make Readability think this is an article. Usually it needs some amount of text to consider it an article, otherwise it just ignores the block.</p>
            <p>Here is another paragraph with enough words to score higher in the Readability algorithm.</p>
          </div>
          <footer>
            <p>Footer content that might be ignored.</p>
          </footer>
        </body>
      </html>
    `;

    vi.mocked(axios.get).mockResolvedValueOnce({
      data: mockHtml,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });

    const result = await fetcher.fetch('https://example.com/test-article');

    expect(axios.get).toHaveBeenCalledWith('https://example.com/test-article', expect.any(Object));
    expect(result.title).toBe('Test Article');
    expect(result.siteName).toBe('Test Site');
    expect(result.excerpt).toBe('An excerpt of the test article.');
    expect(result.url).toBe('https://example.com/test-article');

    // Check markdown generation
    expect(result.content).toContain('This is a **bold** statement.');
    expect(result.content).toContain('*   Item 1');
    expect(result.content).toContain('*   Item 2');
    expect(result.content).toContain('[A link](https://example.com/link)');
  });

  it('should handle non-HTML content gracefully', async () => {
    vi.mocked(axios.get).mockResolvedValueOnce({
      data: '{"json": true}',
      headers: { 'content-type': 'application/json' },
    });
    // Fallback tiers also fail for this URL.
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('jina unavailable'));
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('wayback unavailable'));

    await expect(fetcher.fetch('https://example.com/api/data')).rejects.toThrow(/Unsupported content type/);
  });

  it('should handle API errors gracefully when all sources fail', async () => {
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('Network error'));
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('jina unavailable'));
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('wayback unavailable'));

    await expect(fetcher.fetch('https://example.com/')).rejects.toThrow(
      'Failed to fetch web page: direct: Network error; jina: jina unavailable; wayback: wayback unavailable',
    );
  });

  it('should fall back to Jina AI Reader when the direct fetch fails', async () => {
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('blocked by site'));
    vi.mocked(axios.get).mockResolvedValueOnce({
      data: 'Title: Jina Article\nURL Source: https://example.com/blocked\n\nMarkdown Content:\nHello from Jina.',
    });

    const result = await fetcher.fetch('https://example.com/blocked');

    expect(result.source).toBe('jina');
    expect(result.title).toBe('Jina Article');
    expect(result.content).toBe('Hello from Jina.');
    expect(axios.get).toHaveBeenNthCalledWith(2, 'https://r.jina.ai/https://example.com/blocked', expect.any(Object));
  });

  it('should fall back to Wayback Machine when direct and Jina both fail', async () => {
    const archivedHtml = `
      <!DOCTYPE html>
      <html>
        <head><title>Archived Page</title></head>
        <body>
          <article>
            <p>This content survived only in the archive and has enough words to satisfy Readability's heuristics for article detection.</p>
            <p>A second paragraph adds more text so the extraction algorithm considers this a real article.</p>
          </article>
        </body>
      </html>
    `;

    vi.mocked(axios.get).mockRejectedValueOnce(new Error('page removed'));
    vi.mocked(axios.get).mockRejectedValueOnce(new Error('jina unavailable'));
    vi.mocked(axios.get).mockResolvedValueOnce({
      data: {
        archived_snapshots: {
          closest: { url: 'https://web.archive.org/web/20200101000000/https://example.com/gone', available: true },
        },
      },
    });
    vi.mocked(axios.get).mockResolvedValueOnce({
      data: archivedHtml,
      headers: { 'content-type': 'text/html' },
    });

    const result = await fetcher.fetch('https://example.com/gone');

    expect(result.source).toBe('wayback');
    expect(result.title).toBe('Archived Page');
    expect(result.content).toContain('survived only in the archive');
    expect(axios.get).toHaveBeenNthCalledWith(
      4,
      'https://web.archive.org/web/20200101000000/https://example.com/gone',
      expect.any(Object),
    );
  });

  it('should not attempt fallback sources when WEB_FETCH_FALLBACK=false', async () => {
    process.env.WEB_FETCH_FALLBACK = 'false';
    try {
      vi.mocked(axios.get).mockRejectedValueOnce(new Error('Network error'));

      await expect(fetcher.fetch('https://example.com/')).rejects.toThrow(
        'Failed to fetch web page: direct: Network error',
      );
      expect(axios.get).toHaveBeenCalledTimes(1);
    } finally {
      delete process.env.WEB_FETCH_FALLBACK;
    }
  });
});
