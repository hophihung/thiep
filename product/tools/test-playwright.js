// Bộ kiểm thử tự động Playwright cho Page 1 và Page 2
// Chạy: node tools/test-playwright.js
const http = require('http');
const fs = require('fs');
const path = require('path');

const PW_PATH = 'C:/Users/Ho Phi Hung/AppData/Local/Programs/Python/Python312/Lib/site-packages/playwright/driver/package';
const { chromium } = require(PW_PATH);

const ROOT = path.join(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon'
};

function startServer() {
  return new Promise((resolve) => {
    const reqLog = [];
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      reqLog.push(u);
      const rel = u === '/' ? '/index.html' : u;
      const fp = path.join(ROOT, rel);
      if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(fs.readFileSync(fp));
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port, reqLog }));
  });
}

(async () => {
  const { srv, port, reqLog } = await startServer();
  const base = `http://127.0.0.1:${port}`;
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 430, height: 860 } });
    const page = await context.newPage();

    const errors = [];
    page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

    console.log('=== 1. KIỂM THỬ PAGE 1 ===');
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    const p1 = await page.evaluate(() => {
      const pageEl = document.getElementById('page1');
      const imgs = [...document.querySelectorAll('img')].map(i => ({
        src: i.getAttribute('src'),
        ok: i.complete && i.naturalWidth > 0,
        w: i.naturalWidth
      }));
      return {
        hasJsClass: document.documentElement.classList.contains('js'),
        hasReadyClass: pageEl && pageEl.classList.contains('ready'),
        title: document.querySelector('.title-script')?.textContent,
        caps: document.querySelector('.title-caps')?.textContent,
        hint: document.querySelector('.hint')?.textContent,
        handle: document.querySelector('.handle')?.textContent,
        sealHref: document.getElementById('seal')?.getAttribute('href'),
        imgs
      };
    });
    console.log('Page 1 state:', JSON.stringify(p1, null, 2));
    await page.screenshot({ path: path.join(ROOT, 'tools', 'shot-page1.png') });

    console.log('=== 2. CLICK CON DẤU SÁP -> CHUYỂN QUA PAGE 2 ===');
    await page.click('#seal');
    await page.waitForURL('**/page2/index.html', { timeout: 5000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);

    const p2 = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img')];
      const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
      const fxEls = [...document.querySelectorAll('[data-fx]')];
      const fxCounts = {};
      fxEls.forEach(e => { const k = e.getAttribute('data-fx'); fxCounts[k] = (fxCounts[k] || 0) + 1; });
      const rvInCount = document.querySelectorAll('.rv-in').length;
      const mapLink = document.querySelector('a.map-link');
      const footer = document.querySelector('.footer-overflow-container');
      const underlineEmptySpans = [...document.querySelectorAll('span.zYq_BQ[style*="text-decoration-line:underline"]')];
      // kiểm tra có dòng chữ nào bị tràn ngang quá khung 360px không
      const secRects = [...document.querySelectorAll('section[id^="PB"]')].map(s => s.getBoundingClientRect());
      const overflowTexts = [];
      document.querySelectorAll('p._28USrA').forEach(p => {
        if (/color:\s*transparent/.test(p.getAttribute('style') || '')) return;
        const sec = p.closest('section[id^="PB"]');
        if (!sec) return;
        const sr = sec.getBoundingClientRect();
        const pr = p.getBoundingClientRect();
        if (pr.right > sr.right + 8 || pr.left < sr.left - 8) {
          overflowTexts.push({ text: p.textContent.trim().slice(0, 50), left: Math.round(pr.left - sr.left), right: Math.round(pr.right - sr.right) });
        }
      });
      return {
        url: location.pathname,
        hasJsReveal: document.documentElement.classList.contains('js-reveal'),
        totalImgs: imgs.length,
        brokenImgs: broken,
        totalFx: fxEls.length,
        fxCounts,
        initialRvIn: rvInCount,
        mapLinkHref: mapLink ? mapLink.getAttribute('href') : null,
        mapLinkText: mapLink ? mapLink.textContent.trim() : null,
        hasFooterInDom: !!footer,
        underlineEmptySpansCount: underlineEmptySpans.length,
        overflowTexts
      };
    });
    console.log('Page 2 initial state:', JSON.stringify(p2, null, 2));
    await page.screenshot({ path: path.join(ROOT, 'tools', 'shot-page2-top.png') });

    console.log('=== 3. CUỘN QUA TẤT CẢ CÁC SECTION TRÊN PAGE 2 ===');
    const scrollResult = await page.evaluate(async () => {
      const scroller = document.querySelector('.ZRRuDw') || document.scrollingElement;
      const max = scroller.scrollHeight;
      for (let y = 0; y <= max; y += 300) {
        scroller.scrollTop = y;
        await new Promise(r => setTimeout(r, 120));
      }
      await new Promise(r => setTimeout(r, 400));
      return {
        scrollHeight: max,
        rvInAfterScroll: document.querySelectorAll('.rv-in').length,
        totalFx: document.querySelectorAll('[data-fx]').length
      };
    });
    console.log('Page 2 after scroll:', JSON.stringify(scrollResult, null, 2));
    await page.screenshot({ path: path.join(ROOT, 'tools', 'shot-page2-bottom.png') });

    console.log('=== 4. KIỂM TRA REQUESTS & ERRORS ===');
    console.log('enhance.js requested:', reqLog.includes('/page2/enhance.js'));
    console.log('enhance.css requested:', reqLog.includes('/page2/enhance.css'));
    console.log('Console/Page errors:', errors);
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
})();
