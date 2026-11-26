import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const browserPaths = [
  process.env.LOCAL_PAGE_BROWSER,
  ...[process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA]
    .filter(Boolean).flatMap(root => [
      join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ]),
];

export function localPageUrl(input, appPort) {
  const url = typeof input === 'string' && input.length <= 480 && URL.parse(input.trim());
  if (!url || !['http:', 'https:'].includes(url.protocol) ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
      url.username || url.password || Number(url.port) === appPort) {
    return null;
  }
  return url;
}

export async function readLocalPage(url, maxBytes) {
  const executablePath = browserPaths.find(path => path && existsSync(path));
  if (!executablePath) throw new Error('Microsoft Edge 또는 Google Chrome을 찾을 수 없습니다.');

  const browser = await chromium.launch({ executablePath, headless: true, chromiumSandbox: true, timeout: 10_000 });
  try {
    const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
    await context.routeWebSocket('**/*', socket => socket.close());
    await context.route('**/*', async route => {
      const request = route.request();
      if (new URL(request.url()).origin !== url.origin || request.method() !== 'GET' ||
          ['image', 'font', 'media'].includes(request.resourceType())) {
        await route.abort();
        return;
      }
      try {
        const response = await route.fetch({ maxRedirects: 0, timeout: 8_000 });
        if (response.status() >= 300 && response.status() < 400) {
          await route.abort();
          return;
        }
        await route.fulfill({ response });
      } catch {
        await route.abort().catch(() => {});
      }
    });
    const page = await context.newPage();
    const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 12_000 });
    if (!response?.ok()) throw new Error('페이지를 열 수 없습니다. 로컬 사이트 주소와 실행 상태를 확인하세요.');
    await page.waitForLoadState('networkidle', { timeout: 4_000 }).catch(() => {});
    const title = await page.title();
    const body = (await page.locator('body').innerText({ timeout: 3_000 })).trim();
    if (!body) throw new Error('화면에서 읽을 수 있는 본문을 찾지 못했습니다.');
    const text = ['로컬 페이지: ' + url.href, '제목: ' + title, '', body].join('\n');
    const bytes = Buffer.from(text);
    return {
      path: url.href,
      content: new TextDecoder().decode(bytes.subarray(0, maxBytes), { stream: true }),
      truncated: bytes.length > maxBytes,
    };
  } finally {
    await browser.close();
  }
}
