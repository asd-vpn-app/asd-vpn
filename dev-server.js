// Локальный сервер для просмотра интерфейса: node dev-server.js
// /api/fetch — загрузка подписки с вашего компьютера (обход CORS в браузере).
// В APK этот обход не нужен: там запрос делает само приложение.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'www');
const PORT = process.env.PORT || 5173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const PASS_HEADERS = ['profile-title', 'subscription-userinfo', 'profile-update-interval', 'announce', 'support-url', 'profile-web-page-url', 'content-type'];

async function proxyFetch(req, res) {
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
  try {
    const q = new URL(req.url, 'http://localhost').searchParams;
    const url = q.get('url');
    if (!/^https?:\/\//i.test(url || '')) return send(400, { error: 'Нужна ссылка http(s)' });
    const headers = JSON.parse(q.get('headers') || '{}');
    const timeout = Math.min(30, Math.max(3, Number(q.get('timeout')) || 10)) * 1000;
    const r = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(timeout) });
    const out = {};
    PASS_HEADERS.forEach(h => { const v = r.headers.get(h); if (v != null) out[h] = v; });
    send(200, { status: r.status, headers: out, body: await r.text() });
  } catch (e) {
    send(200, { status: 0, error: e.name === 'TimeoutError' ? 'Превышено время ожидания' : e.message });
  }
}

http.createServer((req, res) => {
  if (req.url.startsWith('/api/fetch')) return proxyFetch(req, res);
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`VPN UI: http://localhost:${PORT}`));
