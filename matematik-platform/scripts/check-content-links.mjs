import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';

export const DEFAULT_BASE_URL = 'https://www.ugurhoca.com';
export const DEFAULT_CONCURRENCY = 6;
export const DEFAULT_TIMEOUT_MS = 20_000;
export const DEFAULT_TOTAL_TIMEOUT_MS = 10 * 60 * 1000;
export const DEFAULT_MAX_RETRIES = 2;
export const DEFAULT_RETRY_DELAY_MS = 500;
export const PDF_INSPECT_BYTES = 1024;
export const DRIVE_HTML_INSPECT_BYTES = 256 * 1024;
export const SUPABASE_PAGE_SIZE = 1000;

const PRIORITY_URL_FIELDS = ['file_url', 'solution_url', 'video_url'];
const GOOGLE_DRIVE_HOSTS = new Set(['drive.google.com', 'docs.google.com']);
const GOOGLE_LOGIN_HOST = 'accounts.google.com';
const TOTAL_TIMEOUT_REASON = 'toplam tarama süresi doldu';

export function parseCliArgs(argv = process.argv.slice(2)) {
  const options = {
    baseUrl: DEFAULT_BASE_URL,
    jsonPath: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--base-url' && argv[i + 1]) {
      options.baseUrl = argv[i + 1];
      i += 1;
    } else if (token.startsWith('--base-url=')) {
      options.baseUrl = token.slice('--base-url='.length);
    } else if (token === '--json' && argv[i + 1]) {
      options.jsonPath = argv[i + 1];
      i += 1;
    } else if (token.startsWith('--json=')) {
      options.jsonPath = token.slice('--json='.length);
    }
  }

  return options;
}

export function resolveLinkUrl(rawUrl, baseUrl = DEFAULT_BASE_URL) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const resolved = trimmed.startsWith('/')
      ? new URL(trimmed, baseUrl)
      : new URL(trimmed);

    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }

    return resolved.toString();
  } catch {
    return null;
  }
}

export function sanitizeUrlForReport(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return trimmed.split(/[?#]/)[0];
  }
}

export function formatDocumentGrade(doc) {
  const raw = Array.isArray(doc?.grade)
    ? doc.grade
    : Array.isArray(doc?.grades)
      ? doc.grades
      : (doc?.grade ?? doc?.grades);

  if (Array.isArray(raw)) {
    return raw.length > 0 ? raw.join(', ') : '-';
  }
  if (raw === null || raw === undefined || raw === '') {
    return '-';
  }
  return String(raw);
}

export function getDocumentUrlFields(doc) {
  if (!doc || typeof doc !== 'object') return [];

  const keys = Object.keys(doc).filter(
    (key) => key === 'url' || key.endsWith('_url'),
  );
  const ordered = [
    ...PRIORITY_URL_FIELDS.filter((field) => field in doc),
    ...keys.filter((field) => !PRIORITY_URL_FIELDS.includes(field)).sort(),
  ];

  return ordered;
}

export function extractDocumentLinks(documents, baseUrl = DEFAULT_BASE_URL) {
  const entries = [];

  for (const doc of documents || []) {
    if (!doc || doc.is_admin_only === true) {
      continue;
    }

    const grade = formatDocumentGrade(doc);
    const title = String(doc.title || doc.id || '(Başlıksız)').trim();
    const fields = getDocumentUrlFields(doc);

    for (const field of fields) {
      const rawValue = doc[field];
      if (typeof rawValue !== 'string' || !rawValue.trim()) {
        continue;
      }

      const trimmed = rawValue.trim();
      const resolvedUrl = resolveLinkUrl(trimmed, baseUrl);
      if (!resolvedUrl) {
        entries.push({
          documentId: String(doc.id ?? ''),
          title,
          grade,
          field,
          rawUrl: trimmed,
          url: null,
          isInvalid: true,
        });
        continue;
      }

      entries.push({
        documentId: String(doc.id ?? ''),
        title,
        grade,
        field,
        rawUrl: trimmed,
        url: resolvedUrl,
      });
    }
  }

  return entries;
}

function isSiteInternalPdfUrl(urlString, baseUrl = DEFAULT_BASE_URL) {
  if (!urlString || typeof urlString !== 'string') return false;
  try {
    const parsed = new URL(urlString);
    const baseOrigin = new URL(baseUrl).origin;
    if (parsed.origin !== baseOrigin) return false;
    const pathname = parsed.pathname.toLowerCase();
    return pathname.endsWith('.pdf') || pathname.startsWith('/documents/');
  } catch {
    return false;
  }
}

export function extractAnnouncementPdfLinks(
  announcements,
  baseUrl = DEFAULT_BASE_URL,
) {
  const entries = [];

  for (const announcement of announcements || []) {
    if (!announcement || typeof announcement !== 'object') {
      continue;
    }

    const rawTitle = String(
      announcement.title || announcement.id || '(Başlıksız)',
    ).trim();
    const title = `Duyuru: ${rawTitle}`;
    const documentId = `announcement-${String(announcement.id ?? '')}`;

    const candidates = [];
    if (
      typeof announcement.link_url === 'string' &&
      announcement.link_url.trim()
    ) {
      candidates.push({
        field: 'link_url',
        rawUrl: announcement.link_url.trim(),
      });
    }

    if (typeof announcement.content === 'string' && announcement.content) {
      const markdownLinkRe = /(?<!!)\[[^\]]*\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g;
      for (const match of announcement.content.matchAll(markdownLinkRe)) {
        const matchedUrl = match[1]?.trim();
        if (matchedUrl) {
          candidates.push({
            field: 'content',
            rawUrl: matchedUrl,
          });
        }
      }
    }

    for (const candidate of candidates) {
      const resolvedUrl = resolveLinkUrl(candidate.rawUrl, baseUrl);
      if (!resolvedUrl || !isSiteInternalPdfUrl(resolvedUrl, baseUrl)) {
        continue;
      }

      entries.push({
        documentId,
        title,
        grade: '-',
        field: candidate.field,
        rawUrl: candidate.rawUrl,
        url: resolvedUrl,
      });
    }
  }

  return entries;
}

export function deduplicateLinks(entries) {
  const uniqueUrls = [];
  const entriesByUrl = new Map();

  for (const entry of entries || []) {
    if (!entry?.url) {
      continue;
    }
    if (!entriesByUrl.has(entry.url)) {
      entriesByUrl.set(entry.url, []);
      uniqueUrls.push(entry.url);
    }
    entriesByUrl.get(entry.url).push(entry);
  }

  return { uniqueUrls, entriesByUrl };
}

function isGoogleLoginUrl(urlString) {
  if (!urlString || typeof urlString !== 'string') return false;
  try {
    const parsed = new URL(urlString);
    return (
      parsed.hostname === GOOGLE_LOGIN_HOST ||
      parsed.hostname.endsWith(`.${GOOGLE_LOGIN_HOST}`)
    );
  } catch {
    return false;
  }
}

function isGoogleDriveUrl(urlString) {
  if (!urlString || typeof urlString !== 'string') return false;
  try {
    const parsed = new URL(urlString);
    return GOOGLE_DRIVE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isDirectPdfUrl(urlString, baseUrl = DEFAULT_BASE_URL) {
  if (!urlString || typeof urlString !== 'string') return false;
  try {
    const parsed = new URL(urlString);
    const pathname = parsed.pathname.toLowerCase();
    if (pathname.endsWith('.pdf')) {
      return true;
    }
    const baseOrigin = new URL(baseUrl).origin;
    return parsed.origin === baseOrigin && pathname.startsWith('/documents/');
  } catch {
    return false;
  }
}

export function classifyResponse(response, targetUrl = '') {
  const status = Number(response?.status ?? 0);
  const finalUrl = response?.url || targetUrl;
  const locationHeader =
    typeof response?.headers?.get === 'function'
      ? response.headers.get('location')
      : null;

  if (
    isGoogleLoginUrl(finalUrl) ||
    (locationHeader && isGoogleLoginUrl(locationHeader)) ||
    (isGoogleDriveUrl(targetUrl) && isGoogleLoginUrl(finalUrl))
  ) {
    return {
      status: 'kirik',
      reason: 'erişim kapalı',
      httpStatus: status,
    };
  }

  if (status >= 200 && status < 300) {
    return {
      status: 'saglam',
      reason: `HTTP ${status}`,
      httpStatus: status,
    };
  }

  if (status === 404 || status === 410) {
    return {
      status: 'kirik',
      reason: `HTTP ${status}`,
      httpStatus: status,
    };
  }

  if (status === 403 || status === 429 || (status >= 500 && status < 600)) {
    return {
      status: 'belirsiz',
      reason: `HTTP ${status}`,
      httpStatus: status,
    };
  }

  return {
    status: 'belirsiz',
    reason: status ? `HTTP ${status}` : 'bilinmeyen yanıt',
    ...(status ? { httpStatus: status } : {}),
  };
}

async function readResponseBytesLimit(response, maxBytes) {
  if (!response) return new Uint8Array(0);

  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks = [];
    let totalBytes = 0;

    try {
      while (totalBytes < maxBytes) {
        const { value, done } = await reader.read();
        if (done || !value) break;
        const chunkBytes =
          value instanceof Uint8Array ? value : new Uint8Array(value);
        const needed = maxBytes - totalBytes;
        const slice =
          chunkBytes.byteLength > needed
            ? chunkBytes.subarray(0, needed)
            : chunkBytes;
        chunks.push(slice);
        totalBytes += slice.byteLength;
        if (totalBytes >= maxBytes) {
          break;
        }
      }
    } finally {
      try {
        await reader.cancel();
      } catch {
        // Akış iptalinde oluşan hataları yoksay
      }
    }

    const combined = new Uint8Array(totalBytes);
    let offset = 0;
    for (const part of chunks) {
      combined.set(part, offset);
      offset += part.byteLength;
    }
    return combined;
  }

  if (typeof response.arrayBuffer === 'function') {
    const buf = await response.arrayBuffer();
    return new Uint8Array(buf.slice(0, maxBytes));
  }

  return new Uint8Array(0);
}

async function cancelResponseBody(response) {
  try {
    await response?.body?.cancel?.();
  } catch {
    // Gövde iptalinde oluşan akış hatalarını yoksay
  }
}

function looksLikeHtml(text, contentType = '') {
  if (
    contentType.includes('text/html') ||
    contentType.includes('application/xhtml+xml')
  ) {
    return true;
  }
  const trimmed = text.trimStart().toLowerCase();
  return (
    trimmed.startsWith('<!doctype html') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<head') ||
    trimmed.startsWith('<body') ||
    trimmed.includes('<html')
  );
}

export function classifyPdfBytes(response, bytes) {
  const status = Number(response?.status ?? 200);
  const contentType =
    typeof response?.headers?.get === 'function'
      ? (response.headers.get('content-type') || '').toLowerCase()
      : '';
  const text = Buffer.from(bytes).toString('latin1');

  if (text.includes('%PDF-')) {
    return {
      status: 'saglam',
      reason: `HTTP ${status}`,
      httpStatus: status,
    };
  }

  if (looksLikeHtml(text, contentType)) {
    return {
      status: 'kirik',
      reason: 'PDF yerine HTML',
      httpStatus: status,
    };
  }

  return {
    status: 'kirik',
    reason: 'PDF imzası bulunamadı',
    httpStatus: status,
  };
}

function decodeHtmlTitle(rawTitle) {
  return rawTitle
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const DRIVE_LOGIN_TITLE_RE =
  /(\bsign[\s-]*in\b|\blog[\s-]*in\b|oturum\s*a[çc](?:[ıi]n)?|giri[şs]\s*yap|google\s*(?:accounts|hesaplar[ıi]))/i;
const DRIVE_ACCESS_DENIED_TITLE_RE =
  /(access\s*denied|permission\s*denied|you\s*need\s*(?:access|permission)|request\s*access|eri[şs]im\s*(?:reddedildi|engellendi|izni|kapal[ıi]|yok)|izin\s*(?:gerekiyor|isteyin|yok)|görüntüleme\s*izniniz\s*yok)/i;
const DRIVE_NOT_FOUND_TITLE_RE =
  /(\bnot\s*found\b|error\s*404|hata\s*404|\b404\b|does\s*not\s*exist|unable\s*to\s*open|bulunamad[ıi]|mevcut\s*de[ğg]il|çöp\s*kutusun|moved\s*to\s*trash)/i;
const DRIVE_UNCERTAIN_TITLE_RE =
  /(quota\s*exceeded|too\s*many\s*users|virus\s*scan|unusual\s*traffic|kota\s*a[şs][ıi]ld[ıi]|ola[ğg]an\s*d[ıi][şs][ıi]|sorry|üzgünüz|\berror\b|\bhata\b|^google\s*(?:drive|docs|sheets|slides)$)/i;

export function classifyGoogleDriveBody(response, bytes) {
  const status = Number(response?.status ?? 200);
  const contentType =
    typeof response?.headers?.get === 'function'
      ? (response.headers.get('content-type') || '').toLowerCase()
      : '';
  const latinHead = Buffer.from(bytes.subarray(0, PDF_INSPECT_BYTES)).toString(
    'latin1',
  );

  if (contentType.includes('application/pdf') || latinHead.includes('%PDF-')) {
    return {
      status: 'saglam',
      reason: `HTTP ${status}`,
      httpStatus: status,
    };
  }

  const html = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!titleMatch) {
    return {
      status: 'belirsiz',
      reason: 'Google Drive başlığı okunamadı',
      httpStatus: status,
    };
  }

  const title = decodeHtmlTitle(titleMatch[1]);
  if (!title) {
    return {
      status: 'belirsiz',
      reason: 'Google Drive başlığı boş',
      httpStatus: status,
    };
  }

  if (
    DRIVE_LOGIN_TITLE_RE.test(title) ||
    DRIVE_ACCESS_DENIED_TITLE_RE.test(title)
  ) {
    return {
      status: 'kirik',
      reason: 'erişim kapalı',
      httpStatus: status,
    };
  }

  if (DRIVE_NOT_FOUND_TITLE_RE.test(title)) {
    return {
      status: 'kirik',
      reason: 'bulunamadı',
      httpStatus: status,
    };
  }

  if (DRIVE_UNCERTAIN_TITLE_RE.test(title)) {
    return {
      status: 'belirsiz',
      reason: 'Google Drive durumu belirsiz',
      httpStatus: status,
    };
  }

  return {
    status: 'saglam',
    reason: `HTTP ${status}`,
    httpStatus: status,
  };
}

export function classifyError(error) {
  if (
    error &&
    typeof error === 'object' &&
    (error.name === 'TimeoutError' || error.name === 'AbortError')
  ) {
    return {
      status: 'belirsiz',
      reason: 'zaman aşımı',
    };
  }

  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'ağ hatası';

  return {
    status: 'belirsiz',
    reason: message || 'ağ hatası',
  };
}

function shouldRetryStatus(status) {
  return status === 429 || (status >= 500 && status < 600);
}

function wait(ms) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry(
  url,
  {
    fetchImpl = globalThis.fetch,
    baseUrl = DEFAULT_BASE_URL,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    maxRetries = DEFAULT_MAX_RETRIES,
    retryDelayMs = DEFAULT_RETRY_DELAY_MS,
    deadline = Infinity,
  } = {},
) {
  let lastResult = null;
  const directPdf = isDirectPdfUrl(url, baseUrl);
  const driveUrl = isGoogleDriveUrl(url);

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const remainingBeforeAttempt = deadline - Date.now();
    if (remainingBeforeAttempt <= 0) {
      return {
        status: 'belirsiz',
        reason: TOTAL_TIMEOUT_REASON,
      };
    }

    const effectiveTimeoutMs = Number.isFinite(remainingBeforeAttempt)
      ? Math.max(1, Math.min(timeoutMs, remainingBeforeAttempt))
      : timeoutMs;

    const controller = new AbortController();
    let timedOut = false;
    let deadlineExpired = false;
    const timer = setTimeout(() => {
      timedOut = true;
      deadlineExpired = Number.isFinite(deadline) && Date.now() >= deadline;
      controller.abort(new DOMException('Timed out', 'TimeoutError'));
    }, effectiveTimeoutMs);

    try {
      const headers = {
        'User-Agent': 'ugurhoca-link-check/1.0',
      };
      if (directPdf) {
        headers.Range = `bytes=0-${PDF_INSPECT_BYTES - 1}`;
      }

      const response = await fetchImpl(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers,
      });

      let classified = classifyResponse(response, url);
      const statusCode = Number(response?.status ?? 0);
      const is2xx = statusCode >= 200 && statusCode < 300;
      const finalUrl = response?.url || url;

      if (classified.status === 'saglam' && is2xx && directPdf) {
        const bytes = await readResponseBytesLimit(response, PDF_INSPECT_BYTES);
        classified = classifyPdfBytes(response, bytes);
      } else if (
        classified.status === 'saglam' &&
        is2xx &&
        (driveUrl || isGoogleDriveUrl(finalUrl))
      ) {
        const bytes = await readResponseBytesLimit(
          response,
          DRIVE_HTML_INSPECT_BYTES,
        );
        classified = classifyGoogleDriveBody(response, bytes);
      } else {
        await cancelResponseBody(response);
      }

      lastResult = classified;

      if (
        classified.status === 'belirsiz' &&
        shouldRetryStatus(statusCode) &&
        attempt < maxRetries
      ) {
        const delay = retryDelayMs * (attempt + 1);
        if (Number.isFinite(deadline) && Date.now() + delay >= deadline) {
          return {
            status: 'belirsiz',
            reason: TOTAL_TIMEOUT_REASON,
          };
        }
        await wait(delay);
        continue;
      }

      return classified;
    } catch (error) {
      if (
        deadlineExpired ||
        (Number.isFinite(deadline) && Date.now() >= deadline)
      ) {
        return {
          status: 'belirsiz',
          reason: TOTAL_TIMEOUT_REASON,
        };
      }

      const effectiveError = timedOut
        ? new DOMException('Timed out', 'TimeoutError')
        : error;
      lastResult = classifyError(effectiveError);

      if (attempt < maxRetries) {
        const delay = retryDelayMs * (attempt + 1);
        if (Number.isFinite(deadline) && Date.now() + delay >= deadline) {
          return {
            status: 'belirsiz',
            reason: TOTAL_TIMEOUT_REASON,
          };
        }
        await wait(delay);
        continue;
      }

      return lastResult;
    } finally {
      clearTimeout(timer);
    }
  }

  return (
    lastResult ?? {
      status: 'belirsiz',
      reason: 'bilinmeyen hata',
    }
  );
}

/**
 * @param {object} options
 * @param {Array<Record<string, any>>} [options.documents]
 * @param {Array<Record<string, any>>} [options.announcements]
 * @param {string} [options.baseUrl]
 * @param {typeof globalThis.fetch} [options.fetchImpl]
 * @param {number} [options.concurrency]
 * @param {number} [options.timeoutMs]
 * @param {number} [options.totalTimeoutMs]
 * @param {number} [options.maxRetries]
 * @param {number} [options.retryDelayMs]
 */
export async function checkContentLinks({
  documents = [],
  announcements = [],
  baseUrl = DEFAULT_BASE_URL,
  fetchImpl = globalThis.fetch,
  concurrency = DEFAULT_CONCURRENCY,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  totalTimeoutMs = DEFAULT_TOTAL_TIMEOUT_MS,
  maxRetries = DEFAULT_MAX_RETRIES,
  retryDelayMs = DEFAULT_RETRY_DELAY_MS,
}) {
  const entries = [
    ...extractDocumentLinks(documents, baseUrl),
    ...extractAnnouncementPdfLinks(announcements, baseUrl),
  ];
  const { uniqueUrls } = deduplicateLinks(entries);
  const outcomesByUrl = new Map();
  const deadline = Number.isFinite(totalTimeoutMs)
    ? Date.now() + Math.max(0, totalTimeoutMs)
    : Infinity;

  let cursor = 0;
  const workerCount = Math.min(
    Math.max(1, concurrency),
    uniqueUrls.length || 1,
  );

  async function worker() {
    while (cursor < uniqueUrls.length) {
      if (Number.isFinite(deadline) && Date.now() >= deadline) {
        break;
      }
      const currentIndex = cursor;
      cursor += 1;
      const targetUrl = uniqueUrls[currentIndex];
      const outcome = await fetchWithRetry(targetUrl, {
        fetchImpl,
        baseUrl,
        timeoutMs,
        maxRetries,
        retryDelayMs,
        deadline,
      });
      outcomesByUrl.set(targetUrl, outcome);
    }
  }

  if (uniqueUrls.length > 0) {
    await Promise.all(Array.from({ length: workerCount }, () => worker()));
  }

  const results = entries.map((entry) => {
    if (entry.isInvalid || !entry.url) {
      return {
        documentId: entry.documentId,
        title: entry.title,
        grade: entry.grade,
        field: entry.field,
        url: sanitizeUrlForReport(entry.rawUrl),
        status: 'kirik',
        reason: 'geçersiz adres',
      };
    }

    const outcome = outcomesByUrl.get(entry.url) ?? {
      status: 'belirsiz',
      reason: TOTAL_TIMEOUT_REASON,
    };

    return {
      documentId: entry.documentId,
      title: entry.title,
      grade: entry.grade,
      field: entry.field,
      url: sanitizeUrlForReport(entry.url),
      status: outcome.status,
      reason: outcome.reason,
      ...(outcome.httpStatus !== undefined
        ? { httpStatus: outcome.httpStatus }
        : {}),
    };
  });

  const summary = {
    totalDocuments: (documents || []).filter(
      (d) => d && d.is_admin_only !== true,
    ).length,
    totalLinks: results.length,
    uniqueUrls: uniqueUrls.length,
    saglam: results.filter((r) => r.status === 'saglam').length,
    kirik: results.filter((r) => r.status === 'kirik').length,
    belirsiz: results.filter((r) => r.status === 'belirsiz').length,
  };

  return {
    checkedAt: new Date().toISOString(),
    baseUrl,
    summary,
    results,
  };
}

export function getExitCode(report) {
  return Number(report?.summary?.kirik ?? 0) > 0 ? 1 : 0;
}

export function formatReportLines(report) {
  const lines = [
    `Toplam belge: ${report.summary.totalDocuments} | Bağlantı: ${report.summary.totalLinks} | Tekil URL: ${report.summary.uniqueUrls}`,
    `Sağlam: ${report.summary.saglam} | Kırık: ${report.summary.kirik} | Belirsiz: ${report.summary.belirsiz}`,
  ];

  const issues = report.results.filter((item) => item.status !== 'saglam');
  if (issues.length > 0) {
    lines.push('');
    for (const item of issues) {
      lines.push(
        `[${item.status}] Başlık: ${item.title} | Sınıf: ${item.grade} | Alan: ${item.field} | Neden: ${item.reason} | URL: ${sanitizeUrlForReport(item.url)}`,
      );
    }
  }

  return lines.join('\n');
}

export async function fetchPublishedDocuments(
  supabaseUrl,
  anonKey,
  { createClientImpl = createClient } = {},
) {
  const supabase = createClientImpl(supabaseUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const allDocs = [];
  const pageSize = SUPABASE_PAGE_SIZE;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .not('is_admin_only', 'is', true)
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Supabase documents sorgusu başarısız: ${error.message}`);
    }

    const batch = data || [];
    allDocs.push(...batch);
    if (batch.length < pageSize) {
      break;
    }
    from += pageSize;
  }

  return allDocs;
}

export async function fetchPublishedAnnouncements(
  supabaseUrl,
  anonKey,
  { createClientImpl = createClient } = {},
) {
  const supabase = createClientImpl(supabaseUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const allAnnouncements = [];
  const pageSize = SUPABASE_PAGE_SIZE;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('announcements')
      .select('id, title, content, link_url')
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(
        `Supabase announcements sorgusu başarısız: ${error.message}`,
      );
    }

    const batch = data || [];
    allAnnouncements.push(...batch);
    if (batch.length < pageSize) {
      break;
    }
    from += pageSize;
  }

  return allAnnouncements;
}

async function main() {
  const options = parseCliArgs(process.argv.slice(2));
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    console.error(
      'NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY ortam değişkenleri gereklidir.',
    );
    process.exitCode = 1;
    return;
  }

  const [documents, announcements] = await Promise.all([
    fetchPublishedDocuments(supabaseUrl, anonKey),
    fetchPublishedAnnouncements(supabaseUrl, anonKey),
  ]);

  const report = await checkContentLinks({
    documents,
    announcements,
    baseUrl: options.baseUrl,
  });

  console.log(formatReportLines(report));

  if (options.jsonPath) {
    const resolvedJsonPath = path.resolve(process.cwd(), options.jsonPath);
    await fs.mkdir(path.dirname(resolvedJsonPath), { recursive: true });
    await fs.writeFile(
      resolvedJsonPath,
      JSON.stringify(report, null, 2),
      'utf8',
    );
  }

  process.exitCode = getExitCode(report);
}

const isDirectExecution =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  await main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
