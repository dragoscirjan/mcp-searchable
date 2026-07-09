import { Readability } from '@mozilla/readability';
import axios from 'axios';
import { JSDOM, VirtualConsole } from 'jsdom';
import TurndownService from 'turndown';

export interface WebFetchResult {
  title: string;
  content: string; // Markdown content
  url: string;
  excerpt?: string;
  siteName?: string;
  /** Which source ultimately produced the content: a direct fetch, or a cache/mirror fallback. */
  source?: 'direct' | 'jina' | 'wayback';
}

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';

const FETCH_TIMEOUT_MS = 10000;
/** Upper bound on total time spent across direct + fallback attempts combined. */
const OVERALL_DEADLINE_MS = 20000;
/** Reject responses larger than this to avoid unbounded buffering/memory pressure. */
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;
const JINA_READER_BASE_URL = 'https://r.jina.ai/';
const WAYBACK_AVAILABILITY_URL = 'https://archive.org/wayback/available';

/** Fallback is on by default; opt out with WEB_FETCH_FALLBACK=false. */
function isFallbackEnabled(): boolean {
  return process.env.WEB_FETCH_FALLBACK !== 'false';
}

/** Redacts the query string so sensitive params (tokens/keys) never reach logs. */
function safeLogUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.search ? `${parsed.origin}${parsed.pathname}?<redacted>` : url;
  } catch {
    return url;
  }
}

export class WebFetcher {
  private turndownService: TurndownService;

  constructor() {
    this.turndownService = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced',
    });
  }

  /**
   * Fetches a URL and extracts Markdown content.
   *
   * Attempts a direct fetch first. If that fails (network error, blocked, non-HTML,
   * or unparsable content) and fallback is enabled, it retries through web caches:
   * 1. Jina AI Reader (handles JS-heavy/blocked pages, no API key required)
   * 2. Wayback Machine (serves the latest archived snapshot for removed/dead pages)
   */
  async fetch(url: string): Promise<WebFetchResult> {
    const errors: string[] = [];
    const deadline = Date.now() + OVERALL_DEADLINE_MS;
    const fail = (): never => {
      throw new Error(`Failed to fetch web page: ${errors.join('; ')}`);
    };

    try {
      return await this.fetchDirect(url);
    } catch (error) {
      errors.push(`direct: ${errorMessage(error)}`);
      console.error(`Direct fetch failed for ${safeLogUrl(url)}:`, errorMessage(error));
    }

    if (!isFallbackEnabled() || Date.now() > deadline) {
      return fail();
    }

    try {
      return await this.fetchViaJina(url);
    } catch (error) {
      errors.push(`jina: ${errorMessage(error)}`);
      console.error(`Jina AI Reader fallback failed for ${safeLogUrl(url)}:`, errorMessage(error));
    }

    if (Date.now() > deadline) {
      return fail();
    }

    try {
      return await this.fetchViaWayback(url);
    } catch (error) {
      errors.push(`wayback: ${errorMessage(error)}`);
      console.error(`Wayback Machine fallback failed for ${safeLogUrl(url)}:`, errorMessage(error));
    }

    return fail();
  }

  private async fetchDirect(url: string): Promise<WebFetchResult> {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      },
      timeout: FETCH_TIMEOUT_MS,
      maxContentLength: MAX_RESPONSE_BYTES,
      maxBodyLength: MAX_RESPONSE_BYTES,
    });

    const contentType = response.headers['content-type']?.toString() || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
      throw new Error(`Unsupported content type: ${contentType}`);
    }

    return { ...this.extractFromHtml(response.data, url), source: 'direct' };
  }

  /** Uses Jina AI Reader (https://r.jina.ai) to fetch pre-rendered, pre-cleaned content. */
  private async fetchViaJina(url: string): Promise<WebFetchResult> {
    const response = await axios.get(`${JINA_READER_BASE_URL}${url}`, {
      headers: { Accept: 'text/plain' },
      timeout: FETCH_TIMEOUT_MS,
      maxContentLength: MAX_RESPONSE_BYTES,
      maxBodyLength: MAX_RESPONSE_BYTES,
    });

    const text = typeof response.data === 'string' ? response.data : '';
    if (!text.trim()) {
      throw new Error('Jina AI Reader returned empty content');
    }

    const titleMatch = /^Title:\s*(.+)$/m.exec(text);
    const contentMarkerIndex = text.indexOf('Markdown Content:');
    const content =
      contentMarkerIndex >= 0 ? text.slice(contentMarkerIndex + 'Markdown Content:'.length).trim() : text.trim();

    return {
      title: titleMatch ? titleMatch[1].trim() : '',
      content,
      url,
      source: 'jina',
    };
  }

  /** Looks up the latest Wayback Machine snapshot and extracts content from it. */
  private async fetchViaWayback(url: string): Promise<WebFetchResult> {
    const availability = await axios.get(WAYBACK_AVAILABILITY_URL, {
      params: { url },
      timeout: FETCH_TIMEOUT_MS,
      maxContentLength: MAX_RESPONSE_BYTES,
      maxBodyLength: MAX_RESPONSE_BYTES,
    });

    const closest = availability.data?.archived_snapshots?.closest;
    const snapshotUrl: string | undefined = closest?.available ? closest.url : undefined;
    if (!snapshotUrl) {
      throw new Error('No archived snapshot available on Wayback Machine');
    }

    const response = await axios.get(snapshotUrl, {
      headers: { 'User-Agent': USER_AGENT },
      timeout: FETCH_TIMEOUT_MS,
      maxContentLength: MAX_RESPONSE_BYTES,
      maxBodyLength: MAX_RESPONSE_BYTES,
    });

    return { ...this.extractFromHtml(response.data, url), source: 'wayback' };
  }

  private extractFromHtml(html: string, url: string): Omit<WebFetchResult, 'source'> {
    // Suppress JSDOM CSS parsing errors
    const virtualConsole = new VirtualConsole();
    const dom = new JSDOM(html, { url, virtualConsole });

    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    if (!article) {
      throw new Error('Failed to extract article content using Readability');
    }

    const markdown = this.turndownService.turndown(article.content || '');

    return {
      title: article.title || '',
      content: markdown,
      url: url,
      excerpt: article.excerpt || undefined,
      siteName: article.siteName || undefined,
    };
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
