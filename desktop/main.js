'use strict';
/* =========================================================
   ASD VPN для Windows: окно с интерфейсом из www/ и ядро xray.exe.
   VPN — TUN-вход Xray (драйвер Wintun): ядро само создаёт адаптер,
   прокладывает маршруты и через WFP закрывает утечки DNS.
   Нужны права администратора (запрашиваются при запуске).
   ========================================================= */
const { app, BrowserWindow, ipcMain, clipboard, shell, Tray, Menu, nativeImage, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const { spawn, execFile } = require('child_process');

const DEV = !app.isPackaged;
// Для разработки: отдельный профиль, чтобы запускаться рядом с установленной версией
if (DEV && process.env.ASD_PROFILE) app.setPath('userData', process.env.ASD_PROFILE);
const RES = DEV ? path.join(__dirname, '..') : process.resourcesPath;
const WWW = DEV ? path.join(RES, 'www') : path.join(RES, 'www');
const CORE = DEV ? path.join(__dirname, 'core') : path.join(RES, 'core');
const XRAY = path.join(CORE, 'xray.exe');
const DATA = app.getPath('userData');
const LOGS = path.join(DATA, 'logs');
const ICON = DEV ? path.join(__dirname, 'build', 'icon.ico') : path.join(RES, 'icon.ico');
fs.mkdirSync(LOGS, { recursive: true });

const ru = () => (app.getLocale() || '').startsWith('ru');

let win = null, tray = null, quitting = false;

/* ---------- Окно ---------- */
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => showWindow());

function createWindow() {
  win = new BrowserWindow({
    width: 420, height: 820, minWidth: 360, minHeight: 640,
    backgroundColor: '#0a0912', title: 'ASD VPN', icon: ICON, autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false, nodeIntegration: false },
  });
  win.setMenu(null);
  win.loadFile(path.join(WWW, 'index.html'));
  win.once('ready-to-show', () => win.show());
  // Внешние ссылки — в браузер
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  // Закрытие при включённом VPN — сворачиваем в трей
  win.on('close', e => {
    if (!quitting && state.state !== 'off') { e.preventDefault(); win.hide(); }
  });
  win.on('show', () => emit('resume', null));
}

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}

function createTray() {
  tray = new Tray(nativeImage.createFromPath(ICON));
  tray.on('click', showWindow);
  updateTray();
}
function updateTray() {
  if (!tray) return;
  const on = state.state === 'on';
  tray.setToolTip('ASD VPN · ' + (on ? (ru() ? 'Подключено' : 'Connected') + (serverName ? ' · ' + serverName : '') : (ru() ? 'Не подключено' : 'Not connected')));
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: ru() ? 'Открыть ASD VPN' : 'Open ASD VPN', click: showWindow },
    { label: ru() ? 'Отключить' : 'Disconnect', enabled: state.state !== 'off', click: () => stopVpn() },
    { type: 'separator' },
    { label: ru() ? 'Выход' : 'Quit', click: () => { quitting = true; app.quit(); } },
  ]));
}

/* ---------- Связь с интерфейсом ---------- */
function js(code) { if (win && !win.isDestroyed()) win.webContents.executeJavaScript(code).catch(() => {}); }
function emit(ev, data) { js(`window.__native && window.__native.emit(${JSON.stringify(ev)}, ${JSON.stringify(data)})`); }
function resolve(id, ok, data) { js(`window.__native && window.__native.resolve(${JSON.stringify(String(id))}, ${ok}, ${JSON.stringify(data)})`); }

/* ---------- VPN ---------- */
let core = null, serverName = '', statsTimer = null, apiPort = 0;
const state = { state: 'off', since: 0 };
const PID_FILE = path.join(DATA, 'xray.pid');

function setState(s, error) {
  state.state = s;
  state.since = s === 'on' ? Date.now() : s === 'off' ? 0 : state.since;
  emit('vpn', Object.assign({}, state, error ? { error } : {}));
  updateTray();
}

const freePort = () => new Promise((res, rej) => {
  const s = net.createServer(); s.unref();
  s.on('error', rej);
  s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
});

// Остался xray от прошлого запуска (сбой приложения) — останавливаем
function killStale() {
  try {
    const pid = Number(fs.readFileSync(PID_FILE, 'utf8'));
    if (pid) { try { process.kill(pid); } catch {} }
    fs.unlinkSync(PID_FILE);
  } catch {}
}

// Настройки TUN и служебные части для Windows поверх конфигурации из интерфейса
function prepareConfig(config, opts) {
  const c = JSON.parse(config);
  const ipv6 = !!opts.ipv6;
  const tun = (c.inbounds || []).find(i => i.protocol === 'tun');
  if (tun) {
    tun.settings = {
      name: 'ASD VPN',
      mtu: 1500,
      gateway: ipv6 ? ['172.19.0.1/30', 'fdfe:dcba:9876::1/126'] : ['172.19.0.1/30'],
      // DNS адаптера — адрес внутри туннеля: запросы уходят в dns-out
      dns: ['172.19.0.2'],
      autoSystemRoutingTable: ipv6 ? ['0.0.0.0/0', '::/0'] : ['0.0.0.0/0'],
      autoOutboundsInterface: 'auto',
      // Без утечек DNS мимо туннеля; IPv6 без маршрутов блокируется, а не идёт мимо VPN
      autoSystemWfpBlockLeak: ['dns', 'misconfigtun'],
    };
  }
  c.log = { loglevel: 'warning', error: path.join(LOGS, 'error.log'), access: path.join(LOGS, 'access.log'), dnsLog: true };
  // Статистика трафика для графика скорости
  c.stats = {};
  c.api = { tag: 'api', listen: `127.0.0.1:${apiPort}`, services: ['StatsService'] };
  c.policy = Object.assign({}, c.policy, { system: Object.assign({}, c.policy && c.policy.system, { statsOutboundUplink: true, statsOutboundDownlink: true }) });
  return JSON.stringify(c, null, 1);
}

async function startVpn(config, optsJson) {
  if (core) await stopVpn(true);
  let opts = {};
  try { opts = JSON.parse(optsJson || '{}'); } catch {}
  serverName = opts.name || '';
  setState('connecting');
  try {
    apiPort = await freePort();
    for (const f of ['error.log', 'access.log']) { try { fs.unlinkSync(path.join(LOGS, f)); } catch {} }
    const file = path.join(DATA, 'config.json');
    fs.writeFileSync(file, prepareConfig(config, opts));
    let output = '';
    const p = spawn(XRAY, ['run', '-c', file], { cwd: CORE, windowsHide: true, env: Object.assign({}, process.env, { XRAY_LOCATION_ASSET: CORE }) });
    core = p;
    fs.writeFileSync(PID_FILE, String(p.pid));
    p.stdout.on('data', d => (output = (output + d).slice(-4000)));
    p.stderr.on('data', d => (output = (output + d).slice(-4000)));
    p.on('exit', () => {
      if (core !== p) return;
      core = null; clearInterval(statsTimer);
      try { fs.unlinkSync(PID_FILE); } catch {}
      if (state.state !== 'off') setState('off', state.state === 'connecting' ? coreError(output) : null);
    });
    // Ждём сообщения ядра о запуске (TUN создаётся несколько секунд)
    const t0 = Date.now();
    while (core === p && Date.now() - t0 < 20000) {
      await new Promise(r => setTimeout(r, 300));
      const log = readTail(path.join(LOGS, 'error.log'), 8000) + output;
      if (/ started/.test(log)) break;
    }
    if (core !== p) return;
    if (state.state === 'connecting') {
      setState('on');
      startStats(p);
    }
  } catch (e) {
    core = null;
    setState('off', String(e.message || e));
  }
}

// Понятная причина ошибки из вывода ядра
function coreError(output) {
  const text = (readTail(path.join(LOGS, 'error.log'), 8000) + '\n' + output).split(/\r?\n/).filter(Boolean);
  if (text.some(l => /Access is denied/i.test(l))) return ru() ? 'нужны права администратора: перезапустите ASD VPN от имени администратора' : 'administrator rights required: restart ASD VPN as administrator';
  if (text.some(l => /wintun/i.test(l) && /fail|not found|load/i.test(l))) return ru() ? 'не удалось загрузить драйвер Wintun' : 'could not load the Wintun driver';
  const line = text.reverse().find(l => /fail|error|rejected|denied|not /i.test(l)) || text[0] || 'core exited';
  return line.replace(/^.*?\] /, '').slice(0, 300);
}

function stopVpn(silent) {
  return new Promise(res => {
    clearInterval(statsTimer);
    const p = core; core = null;
    if (!p) { if (!silent) setState('off'); return res(); }
    p.once('exit', () => res());
    try { p.kill(); } catch { res(); }
    try { fs.unlinkSync(PID_FILE); } catch {}
    setState('off');
    setTimeout(res, 3000);
  });
}

// Скорость: раз в секунду спрашиваем у ядра счётчики (со сбросом)
function startStats(p) {
  clearInterval(statsTimer);
  statsTimer = setInterval(() => {
    if (core !== p) return clearInterval(statsTimer);
    execFile(XRAY, ['api', 'statsquery', `--server=127.0.0.1:${apiPort}`, '-pattern', 'outbound>>>', '-reset'], { windowsHide: true, timeout: 2000 }, (err, out) => {
      if (err) return;
      let up = 0, down = 0;
      try {
        for (const s of JSON.parse(out).stat || []) {
          if (/>>>api>>>|>>>dns-out>>>/.test(s.name)) continue;
          if (s.name.endsWith('uplink')) up += Number(s.value || 0);
          else if (s.name.endsWith('downlink')) down += Number(s.value || 0);
        }
      } catch { return; }
      emit('traffic', { down, up });
    });
  }, 1000);
}

/* ---------- Пинг ---------- */
// Реальная задержка: временный xray с HTTP-входом, запрос через него
async function realPing(config, url, timeoutMs) {
  const port = await freePort();
  const c = JSON.parse(config);
  c.log = { loglevel: 'none' };
  c.inbounds = [{ tag: 'ping-in', protocol: 'http', listen: '127.0.0.1', port }];
  // Для замера не нужны базы стран и фоновые проверки: ядро стартует быстрее и легче
  delete c.observatory; delete c.burstObservatory;
  if (c.routing && Array.isArray(c.routing.rules)) {
    c.routing.rules = c.routing.rules.filter(r => !JSON.stringify([r.domain, r.ip]).match(/geo(ip|site):/));
  }
  const file = path.join(os.tmpdir(), `asdvpn-ping-${port}.json`);
  fs.writeFileSync(file, JSON.stringify(c));
  const p = spawn(XRAY, ['run', '-c', file], { cwd: CORE, windowsHide: true, env: Object.assign({}, process.env, { XRAY_LOCATION_ASSET: CORE }) });
  const deadline = Date.now() + (timeoutMs || 10000);
  try {
    // ждём, пока поднимется вход
    while (Date.now() < deadline) {
      const ok = await new Promise(r => { const s = net.connect(port, '127.0.0.1', () => { s.destroy(); r(true); }); s.on('error', () => r(false)); });
      if (ok) break;
      if (p.exitCode != null) return -1;
      await new Promise(r => setTimeout(r, 80));
    }
    const target = new URL(url.replace(/^https:/, 'http:'));
    const t0 = Date.now();
    const status = await new Promise(r => {
      const req = http.request({ host: '127.0.0.1', port, method: 'GET', path: target.href, headers: { Host: target.host }, timeout: Math.max(1000, deadline - Date.now()) }, res => { res.resume(); res.on('end', () => r(res.statusCode)); });
      req.on('timeout', () => { req.destroy(); r(0); });
      req.on('error', () => r(0));
      req.end();
    });
    return status >= 200 && status < 400 ? Math.max(1, Date.now() - t0) : -1;
  } finally {
    try { p.kill(); } catch {}
    setTimeout(() => { try { fs.unlinkSync(file); } catch {} }, 1000);
  }
}

function tcpPing(host, port, timeoutMs) {
  return new Promise(res => {
    require('dns').lookup(host, (err, addr) => {
      if (err) return res(-1);
      const t0 = process.hrtime.bigint();
      const s = net.connect({ host: addr, port });
      const done = v => { s.destroy(); res(v); };
      s.setTimeout(timeoutMs || 5000, () => done(-1));
      s.on('connect', () => done(Math.max(1, Number((process.hrtime.bigint() - t0) / 1000000n))));
      s.on('error', () => done(-1));
    });
  });
}

/* ---------- Прочее ---------- */
function readTail(file, max) {
  try {
    const st = fs.statSync(file);
    const fd = fs.openSync(file, 'r');
    const len = Math.min(max, st.size);
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, st.size - len);
    fs.closeSync(fd);
    return buf.toString('utf8');
  } catch { return ''; }
}

async function httpGet(url, headersJson, timeout) {
  const headers = JSON.parse(headersJson || '{}');
  const r = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(Math.max(3, Number(timeout) || 10) * 1000) });
  const h = {}; r.headers.forEach((v, k) => (h[k.toLowerCase()] = v));
  return { status: r.status, headers: h, body: await r.text() };
}

async function installUpdate(url, name) {
  try {
    emit('update', { state: 'progress', p: 0 });
    const r = await fetch(url, { redirect: 'follow' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const total = Number(r.headers.get('content-length')) || 0;
    const file = path.join(os.tmpdir(), path.basename(name));
    const out = fs.createWriteStream(file);
    let done = 0, last = 0;
    for await (const chunk of r.body) {
      out.write(chunk); done += chunk.length;
      const p = total ? Math.floor(done * 100 / total) : 0;
      if (p !== last) { last = p; emit('update', { state: 'progress', p }); }
    }
    await new Promise(res => out.end(res));
    emit('update', { state: 'done', p: 100 });
    // Установщик заменит приложение; перед этим выключаем VPN и выходим
    await stopVpn(true);
    spawn(file, [], { detached: true, stdio: 'ignore' }).unref();
    quitting = true;
    setTimeout(() => app.quit(), 500);
  } catch (e) {
    emit('update', { state: 'error', p: 0, error: String(e.message || e) });
  }
}

const asyncCalls = {
  httpGet: (id, url, h, t) => httpGet(url, h, t).then(r => resolve(id, true, r), e => resolve(id, false, String(e.message || e))),
  // Одна повторная попытка: случайный обрыв не должен помечать живой сервер как недоступный
  ping: (id, config, url, ms) => realPing(config, url, ms).catch(() => -1)
    .then(v => (v > 0 ? v : realPing(config, url, ms).catch(() => -1)))
    .then(v => resolve(id, true, v)),
  tcpPing: (id, host, port, ms) => tcpPing(host, port, ms).then(v => resolve(id, true, v)),
  listApps: id => resolve(id, true, []),
  // В Electron 45 буфер обмена в главном процессе асинхронный
  clipboardAsync: id => Promise.resolve(clipboard.readText()).then(t => resolve(id, true, String(t || '')), () => resolve(id, true, '')),
  vpnStart: (config, opts) => startVpn(config, opts),
  vpnStop: () => stopVpn(),
  copy: text => Promise.resolve(clipboard.writeText(String(text))).catch(() => {}),
  openUrl: url => /^https?:/.test(url) && shell.openExternal(url),
  installUpdate: (url, name) => installUpdate(url, name),
  setTheme: (bg, dark) => {
    nativeTheme.themeSource = dark ? 'dark' : 'light';
    if (win) win.setBackgroundColor(bg);
  },
  exit: () => { quitting = true; app.quit(); },
};
const syncCalls = {
  vpnState: () => JSON.stringify(state),
  clipboard: () => '',
  deviceInfo: () => JSON.stringify({
    platform: 'windows', model: 'Windows PC', release: os.release(), abi: process.arch,
    appVersion: app.getVersion(), core: '',
  }),
  coreLog: () => ['error.log', 'access.log'].map(f => `===== ${f} =====\n${readTail(path.join(LOGS, f), 24 * 1024) || '(пусто)'}`).join('\n'),
};
ipcMain.on('call', (e, fn, ...args) => { const f = asyncCalls[fn]; if (f) Promise.resolve().then(() => f(...args)).catch(() => {}); });
// Синхронный ответ должен прийти всегда, иначе окно зависнет в ожидании
ipcMain.on('sync', (e, fn, ...args) => {
  let v = null;
  try { const f = syncCalls[fn]; v = f ? f(...args) : null; } catch (err) { v = null; }
  e.returnValue = typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? v : null;
});

/* ---------- Жизненный цикл ---------- */
app.whenReady().then(() => {
  killStale();
  createWindow();
  createTray();
});
app.on('before-quit', () => { quitting = true; if (core) { try { core.kill(); } catch {} try { fs.unlinkSync(PID_FILE); } catch {} } });
app.on('window-all-closed', () => { if (state.state === 'off') app.quit(); });
