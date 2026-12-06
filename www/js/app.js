'use strict';
/* ================= Бренд ================= */
const APP = {
  name: 'ASD', suffix: 'VPN', version: '1.2.0',
  // Репозиторий GitHub, где публикуются релизы (владелец/имя). Пусто — проверка обновлений выключена
  repo: 'asd-vpn-app/asd-vpn',
};

/* ================= Иконки ================= */
const ic = (p, extra = '') => `<svg class="ic" viewBox="0 0 24 24" ${extra}>${p}</svg>`;
const I = {
  power: ic('<path d="M12 3v9"/><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>'),
  home: ic('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  stats: ic('<path d="M6 20v-7M12 20V5M18 20v-10"/><path d="M3 20h18"/>'),
  settings: ic('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
  shield: ic('<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z"/>'),
  shieldCheck: ic('<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z" fill="currentColor" fill-opacity=".18"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  shieldX: ic('<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z"/><path d="m9.5 9.5 5 5M14.5 9.5l-5 5"/>'),
  bolt: ic('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  chev: ic('<path d="m9 6 6 6-6 6"/>'),
  chevDown: ic('<path d="m6 9 6 6 6-6"/>'),
  refresh: ic('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
  gauge: ic('<path d="M4.9 19a9 9 0 1 1 14.2 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.2" fill="currentColor"/>'),
  more: ic('<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'),
  down: ic('<path d="M12 4v15M6 13l6 6 6-6"/>'),
  up: ic('<path d="M12 20V5M6 11l6-6 6 6"/>'),
  clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  copy: ic('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  globe: ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  split: ic('<path d="M16 3h5v5M21 3l-7 7M8 21H3v-5M3 21l7-7"/>'),
  route: ic('<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v4a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4"/><path d="M6 11v10"/>'),
  moon: ic('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  lang: ic('<path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 4-3 8-6 9"/><path d="m13 21 4-9 4 9M14.5 18h5"/>'),
  info: ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>'),
  ban: ic('<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'),
  check: ic('<path d="m5 12 5 5 9-10"/>'),
  stop: ic('<rect x="6" y="6" width="12" height="12" rx="2"/>'),
  pin: ic('<path d="M12 17v5M9 3h6l-1 6 4 4H6l4-4z"/>'),
  trash: ic('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  edit: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>'),
  link: ic('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
  clipboard: ic('<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2"/>'),
  qr: ic('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M17 20h4v-3M14 20v.01"/>'),
  sparkle: ic('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  layers: ic('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
  file: ic('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  reset: ic('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  dns: ic('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'),
  lan: ic('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>'),
  scissors: ic('<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>'),
  merge: ic('<path d="M6 3v6a6 6 0 0 0 6 6h6"/><path d="m15 12 3 3-3 3"/><path d="M6 21v-6"/>'),
  ip: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 9v6M12 15V9h2.5a1.8 1.8 0 0 1 0 3.6H12"/>'),
  play: ic('<path d="M7 4v16l13-8z"/>'),
  tg: ic('<path d="m21 4-18 7 6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>'),
  crown: '<svg viewBox="0 0 24 24"><path d="M2.5 7.5l5 4.2L12 4l4.5 7.7 5-4.2-2 11.5h-15z"/><rect x="4.5" y="20" width="15" height="2" rx="1"/></svg>',
};
const LOGO = `<svg class="logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#7C5CFF"/><path d="M16 6.6 24.4 22.6H7.6Z" fill="#fff"/><path d="M16 15.1 19.3 21.6H12.7Z" fill="#7C5CFF"/></svg>`;

/* ================= Справочники ================= */
const SPLIT_APPS = [
  { id: 'bank', name: 'Банк', sub: 'Финансы', color: '#21a038' },
  { id: 'gov', name: 'Госуслуги', sub: 'Сервисы', color: '#0d4cd3' },
  { id: 'maps', name: 'Карты', sub: 'Навигация', color: '#f59e0b' },
  { id: 'taxi', name: 'Такси', sub: 'Транспорт', color: '#eab308' },
  { id: 'market', name: 'Маркетплейс', sub: 'Покупки', color: '#a21caf' },
  { id: 'msg', name: 'Мессенджер', sub: 'Общение', color: '#0ea5e9' },
  { id: 'video', name: 'Видео', sub: 'Развлечения', color: '#ef4444' },
  { id: 'games', name: 'Игры', sub: 'Развлечения', color: '#7c3aed' },
];
const ROUTING = [
  { value: 'all', label: 'Весь трафик через VPN', sub: 'Максимальная защита' },
  { value: 'bypass-ru', label: 'Сайты своей страны напрямую', sub: 'Банки, госсервисы и местные сайты работают без VPN (рекомендуется)' },
];
const DNS = [
  { value: '1.1.1.1', label: 'Cloudflare', sub: '1.1.1.1 · DNS-over-HTTPS' },
  { value: '8.8.8.8', label: 'Google', sub: '8.8.8.8 · DNS-over-HTTPS' },
  { value: '9.9.9.9', label: 'Quad9', sub: '9.9.9.9 · блокирует вредоносные домены' },
];
const IPTYPES = [{ value: 'auto', label: 'Auto' }, { value: 'ipv4', label: 'Только IPv4' }, { value: 'ipv6', label: 'Предпочитать IPv6' }];
const SORTS = [{ value: 'none', label: 'Как у провайдера' }, { value: 'ping', label: 'По пингу' }, { value: 'alpha', label: 'По алфавиту' }];
const CONNECT_TO = [{ value: 'last', label: 'Последний сервер', sub: 'Тот, что был выбран в прошлый раз' }, { value: 'best', label: 'Лучший по пингу', sub: 'Автовыбор в текущей подписке' }];
const PING_METHODS = [
  { value: 'tcp', label: 'TCP-соединение', sub: 'Быстро: время установки соединения' },
  { value: 'real', label: 'Реальная задержка', sub: 'Точно: запрос через сам прокси' },
];

/* ================= Состояние ================= */
const KEY = 'nova-vpn-v2';
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
function dayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; }
const S = {
  status: 'off', tab: 'home', period: 'week',
  subs: saved.subs || [],
  sel: saved.sel || null, // { sub, srv } srv = 'auto' | id
  settings: Object.assign({
    killswitch: true, theme: 'dark', lang: 'auto',
    routing: 'bypass-ru', splitOff: ['bank', 'gov'], adblock: false,
    // Обновление и запуск
    autoUpdateOn: true, updateHours: 1, notifyUpdate: false,
    updateOnOpen: false, pingOnOpen: true, connectOnOpen: false, connectTo: 'last',
    // Запрос подписки
    sendHwid: true, timeout: 10, hwid: '',
    // Список серверов
    sort: 'none', pingMethod: 'real',
    // Для продвинутых
    fragment: false, mux: false, ipType: 'auto', lan: false, dns: '1.1.1.1', socksPort: 10808,
  }, saved.settings),
  connectedAt: 0, connTimer: null, down: [], up: [], session: { down: 0, up: 0 },
  today: saved.today && saved.today.date === dayKey() ? saved.today : { date: dayKey(), down: 0, up: 0, secs: 0 },
  logs: [],
  busy: new Set(), // id подписок, которые обновляются
};
if (!I18N.has(S.settings.lang)) S.settings.lang = 'auto';
if (!ROUTING.some(r => r.value === S.settings.routing)) S.settings.routing = 'bypass-ru';
if (!Array.isArray(S.settings.splitPkgs)) S.settings.splitPkgs = [];
const DEVICE = Native ? Native.info() : {};
// Windows-версия: нет выбора приложений и системного Kill Switch
const DESKTOP = DEVICE.platform === 'windows';
const OS_NAME = DESKTOP ? 'Windows' : 'Android';
if (DEVICE.appVersion) APP.version = DEVICE.appVersion;
I18N.set(S.settings.lang);
S.subs.forEach(s => s.servers.forEach(x => (x.ping = x.ping ?? null)));
if (!S.settings.hwid) S.settings.hwid = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
const userAgent = () => `${APP.name}${APP.suffix}/${APP.version}/${OS_NAME}/${S.settings.hwid}`;
// Параметры запроса подписки (User-Agent, HWID, тайм-аут)
function subOpts(sub) {
  const sendHwid = S.settings.sendHwid && (!sub || sub.sendHwid !== false);
  return {
    userAgent: userAgent(),
    timeout: S.settings.timeout,
    headers: sendHwid ? { 'x-hwid': S.settings.hwid, 'x-device-os': OS_NAME, 'x-ver-os': DEVICE.release || '14', 'x-device-model': DEVICE.model || `${APP.name} ${APP.suffix}` } : {},
  };
}
function save() {
  localStorage.setItem(KEY, JSON.stringify({ subs: S.subs, sel: S.sel, settings: S.settings, today: S.today }));
}

/* ================= Утилиты ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt1 = n => n.toLocaleString(I18N.locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtInt = n => Math.round(n).toLocaleString(I18N.locale());
function fmtBytes(b) {
  if (b < 1024) return `${fmtInt(b)} ${t('Б')}`;
  if (b < 1048576) return `${fmtInt(b / 1024)} ${t('КБ')}`;
  if (b < 1073741824) return `${b < 10485760 ? fmt1(b / 1048576) : fmtInt(b / 1048576)} ${t('МБ')}`;
  return `${fmt1(b / 1073741824)} ${t('ГБ')}`;
}
const fmtTime = sec => [sec / 3600, (sec % 3600) / 60, sec % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
function fmtDur(sec) { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h ? t('{h} ч {m} мин', { h, m }) : t('{m} мин', { m }); }
const fmtDate = ts => new Date(ts).toLocaleDateString(I18N.locale());
const fmtDT = ts => { const d = new Date(ts); return `${d.toLocaleDateString(I18N.locale())} ${d.toLocaleTimeString(I18N.locale(), { hour: '2-digit', minute: '2-digit' })}`; };
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200); }
function copyText(s) { if (Native) Native.copy(s); else navigator.clipboard?.writeText(s).catch(() => {}); }
function vibrate(ms = 12) { if (navigator.vibrate) navigator.vibrate(ms); }
function log(msg, lvl = 'info') {
  const time = new Date().toLocaleTimeString(I18N.locale());
  S.logs.push({ t: time, lvl, msg }); if (S.logs.length > 300) S.logs.shift();
}
const flag = cc => cc && hasFlag(cc) ? `<span class="flag">${flagSVG(cc)}</span>` : `<span class="flag auto">${I.globe}</span>`;
const pingColor = p => (p == null ? 'var(--muted)' : p < 0 ? 'var(--red)' : p < 120 ? 'var(--green)' : p < 250 ? 'var(--orange)' : 'var(--red)');
const pingLevel = p => (p < 0 || p == null ? 0 : p < 80 ? 4 : p < 150 ? 3 : p < 250 ? 2 : 1);
const bars = p => `<span class="bars" style="color:${pingColor(p)}">${[1, 2, 3, 4].map(i => `<i class="${i <= pingLevel(p) ? 'on' : ''}"></i>`).join('')}</span>`;
const pingText = (x, pinging) => pinging ? '<span class="spin-dot"></span>' : x.ping == null ? '' : x.ping < 0 ? `<span class="ping-txt" style="color:var(--red)">${t('таймаут')}</span>` : `<span class="ping-txt" style="color:${pingColor(x.ping)}">${t('{n} мс', { n: fmtInt(x.ping) })}</span>`;

/* ================= Подписки ================= */
const subById = id => S.subs.find(s => s.id === id);
function bestOf(sub) {
  const ok = sub.servers.filter(x => x.ping > 0);
  return ok.length ? ok.reduce((a, b) => (a.ping <= b.ping ? a : b)) : sub.servers[0];
}
function current() {
  if (!S.sel) return null;
  const sub = subById(S.sel.sub); if (!sub || !sub.servers.length) return null;
  const auto = S.sel.srv === 'auto';
  const server = auto ? bestOf(sub) : sub.servers.find(x => x.id === S.sel.srv);
  return server ? { sub, server, auto } : null;
}
function ensureSelection() {
  if (current()) return;
  const sub = S.subs.find(s => s.servers.length);
  S.sel = sub ? { sub: sub.id, srv: 'auto' } : null;
}
// Имя подписки: «Мои серверы» и демо переводятся, если пользователь их не переименовал
const subName = sub => (sub.customName ? sub.name : (sub.id === 'manual' || sub.url === 'demo') ? t(sub.name) : sub.name);

// Демо-подписка: чтобы посмотреть интерфейс без реальной ссылки
function demoPayload() {
  const v = (name, host, type = 'tcp', sec = 'reality') => `vless://00000000-0000-4000-8000-000000000000@${host}:443?type=${type}&security=${sec}&fp=chrome&sni=www.example.com#${encodeURIComponent(name)}`;
  const body = [
    v('🇩🇪 Германия 10 Гбит/с 🔥', 'de.example.net'),
    v('🇺🇸 США 10 Гбит/с 🔥', 'us.example.net'),
    v('🇵🇱 Польша 10 Гбит/с 🔥', 'pl.example.net'),
    v('🇫🇮 Финляндия 10 Гбит/с 🔥', 'fi.example.net'),
    v('🇳🇱 Нидерланды', 'nl.example.net', 'xhttp'),
    v('🇷🇺 Россия ✨ | YouTube без рекламы', 'ru.example.net', 'xhttp'),
    `trojan://secret@tr.example.net:443?type=ws&security=tls#${encodeURIComponent('🇹🇷 Турция')}`,
    `hysteria2://secret@jp.example.net:443#${encodeURIComponent('🇯🇵 Япония | Hysteria')}`,
  ].join('\n');
  return {
    title: 'Демо-подписка',
    info: { used: 0, total: 0, expire: Math.floor(Date.now() / 1000) + 26 * 86400 },
    interval: 1,
    announce: 'demo',
    support: '',
    servers: Sub.parseBody(body),
  };
}
const announceText = sub => (sub.url === 'demo' ? t('Это демонстрационная подписка: серверы ненастоящие. Добавьте ссылку от своего провайдера через «+».') : sub.announce);

function addSubscription(url, data) {
  const id = 'sub' + Sub.hash(url + Date.now());
  const sub = { id, url, name: data.title, updatedAt: Date.now(), info: data.info, interval: data.interval, announce: data.announce, support: data.support, servers: data.servers, collapsed: false, pinned: false };
  S.subs.push(sub);
  if (!current()) S.sel = { sub: id, srv: 'auto' };
  save(); log(t('Добавлена подписка «{name}»: серверов {n}', { name: subName(sub), n: sub.servers.length }));
  return sub;
}
async function loadFromInput(raw) {
  raw = raw.trim();
  if (!raw) return toast(t('Вставьте ссылку'));
  if (/^https?:\/\//i.test(raw)) {
    if (S.subs.some(s => s.url === raw)) return toast(t('Эта подписка уже добавлена'));
    toast(t('Загружаем подписку…'));
    try {
      const data = await Sub.fetchSub(raw, subOpts());
      const sub = addSubscription(raw, data); closeSheet(); renderHome();
      toast(t('Добавлено серверов: {n}', { n: sub.servers.length }));
      pingSub(sub);
    } catch (e) {
      log(t('Ошибка загрузки подписки: {e}', { e: e.message }), 'err');
      toast(t('Не удалось загрузить: {e}', { e: e.message }));
    }
    return;
  }
  // Одна или несколько ссылок на серверы
  const servers = Sub.parseBody(raw);
  if (!servers.length) return toast(t('Не похоже на ссылку подписки или сервера'));
  let manual = S.subs.find(s => s.id === 'manual');
  if (!manual) { manual = { id: 'manual', url: '', name: 'Мои серверы', updatedAt: Date.now(), info: null, interval: 0, announce: '', servers: [], collapsed: false, pinned: false }; S.subs.push(manual); }
  const ids = new Set(manual.servers.map(x => x.id));
  servers.forEach(x => !ids.has(x.id) && manual.servers.push(x));
  if (!current()) S.sel = { sub: 'manual', srv: servers[0].id };
  save(); closeSheet(); renderHome(); pingSub(manual);
  toast(t('Добавлено серверов: {n}', { n: servers.length }));
}
async function refreshSub(sub, quiet) {
  if (S.busy.has(sub.id)) return;
  S.busy.add(sub.id); renderHome();
  try {
    let data;
    if (sub.url === 'demo') { await sleep(700); data = demoPayload(); }
    else if (sub.url) data = await Sub.fetchSub(sub.url, subOpts(sub));
    if (data) {
      const old = new Map(sub.servers.map(x => [x.id, x.ping]));
      const added = data.servers.filter(x => !old.has(x.id)).length;
      data.servers.forEach(x => (x.ping = old.get(x.id) ?? null));
      Object.assign(sub, { servers: data.servers, info: data.info, announce: data.announce, interval: data.interval || sub.interval, updatedAt: Date.now() });
      if (!sub.customName) sub.name = data.title;
      log(t('Подписка «{name}» обновлена: серверов {n}', { name: subName(sub), n: sub.servers.length }));
      if (!quiet || S.settings.notifyUpdate) toast(t('«{name}» обновлена', { name: subName(sub) }) + (added ? ' · ' + t('новых серверов: {n}', { n: added }) : ''));
    }
  } catch (e) {
    log(t('Не удалось обновить «{name}»: {e}', { name: subName(sub), e: e.message }), 'err');
    if (!quiet) toast(t('Не удалось обновить подписку'));
  }
  S.busy.delete(sub.id); ensureSelection(); save(); renderHome();
}

/* ================= Пинг (в APK — настоящий, в браузере — имитация) ================= */
const BASE_PING = { de: 48, nl: 52, fi: 36, pl: 40, se: 44, ee: 30, lv: 33, lt: 35, ru: 14, kz: 60, gb: 60, fr: 70, at: 55, ch: 58, it: 72, es: 85, tr: 68, us: 115, ca: 125, jp: 170, sg: 150, hk: 160, au: 260, br: 240 };
const pinging = new Set();
const isDemo = sub => sub && sub.url === 'demo';
async function pingServer(x, sub) {
  pinging.add(x.id); renderHome();
  if (Native && !isDemo(sub)) {
    const ms = S.settings.timeout * 1000;
    try {
      if (!Xray.supported(x)) x.ping = -1;
      else if (S.settings.pingMethod === 'tcp' && !x.config) x.ping = await Native.tcpPing(x.host, x.port, ms);
      else x.ping = await Native.ping(Xray.build(x, S.settings, { forPing: true, allowInsecure: sub?.allowInsecure, lang: I18N.code() }), ms);
    } catch (e) { x.ping = -1; log(`${x.name}: ${e.message}`, 'err'); }
    if (!(x.ping > 0)) x.ping = -1;
  } else {
    await sleep(rand(250, 1300));
    x.ping = Math.random() < 0.04 ? -1 : Math.round((BASE_PING[x.cc] || 90) * rand(0.85, 1.25) + (S.settings.pingMethod === 'real' ? 25 : 0));
  }
  pinging.delete(x.id);
}
// Не больше 8 проверок одновременно
async function pool(items, n, fn) {
  const q = items.slice();
  await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await fn(q.shift()); }));
}
async function pingSub(sub) {
  await pool(sub.servers, 8, x => pingServer(x, sub));
  log(t('Пинг «{name}»: лучший {best}', { name: subName(sub), best: bestOf(sub)?.name || '—' }));
  save(); renderHome();
}
const pingAll = () => { if (!S.subs.length) return toast(t('Нет серверов')); S.subs.forEach(pingSub); };

/* ================= Подключение ================= */
function connect() {
  if (S.status !== 'off') return;
  const c = current();
  if (!c) { toast(t('Сначала добавьте подписку')); return addSheet(); }
  if (Native && !isDemo(c.sub)) return connectNative(c);
  S.status = 'connecting'; vibrate(); applyStateClass(); renderHome();
  log(t('Подключение к {name} ({proto})', { name: c.server.name, proto: c.server.label }));
  S.connTimer = setTimeout(() => {
    S.status = 'on'; S.connectedAt = Date.now(); S.session = { down: 0, up: 0 };
    seedSpeeds(); vibrate(30); applyStateClass(); renderHome();
    log(t('Подключено: {host}', { host: `${c.server.host}:${c.server.port}` }));
    toast(`${t('Подключено')} · ${c.server.name}`);
  }, 1500);
}
// Настоящее подключение через Android VpnService + ядро Xray
function connectNative(c) {
  if (!Xray.supported(c.server)) return toast(t('Протокол {p} пока не поддерживается', { p: c.server.proto }));
  let config;
  try { config = Xray.build(c.server, S.settings, { allowInsecure: c.sub.allowInsecure, lang: I18N.code() }); }
  catch (e) { log(e.message, 'err'); return toast(t('Не удалось подготовить конфигурацию')); }
  S.status = 'connecting'; S.native = c; vibrate(); applyStateClass(); renderHome();
  log(t('Подключение к {name} ({proto})', { name: c.server.name, proto: c.server.label }));
  Native.start(config, { name: c.server.name, exclude: S.settings.splitPkgs, dns: S.settings.dns, ipv6: S.settings.ipType === 'ipv6' });
}
function onNativeState(d) {
  const was = S.status;
  if (d.state === 'on') {
    S.native = S.native || current() || true;
    if (was !== 'on') {
      S.status = 'on'; S.connectedAt = d.since || Date.now(); S.session = { down: 0, up: 0 };
      S.down = Array(N).fill(0); S.up = Array(N).fill(0);
      vibrate(30); applyStateClass(); renderHome();
      const c = typeof S.native === 'object' ? S.native : current();
      if (c && was === 'connecting') { log(t('Подключено: {host}', { host: `${c.server.host}:${c.server.port}` })); toast(`${t('Подключено')} · ${c.server.name}`); }
    }
  } else if (d.state === 'connecting') {
    S.native = S.native || current() || true;
    S.status = 'connecting'; applyStateClass(); renderHome();
  } else {
    S.status = 'off'; applyStateClass(); renderHome();
    if (d.error) { log(t('Ошибка: {e}', { e: d.error }), 'err'); toast(d.error === 'denied' ? t('Нет разрешения на VPN') : t('Ошибка: {e}', { e: d.error })); }
    else if (was !== 'off') { log(t('Отключено')); if (!S.quietStop) toast(t('VPN отключён')); }
    S.quietStop = false;
    if (S.pendingConnect) { S.pendingConnect = false; setTimeout(connect, 300); }
  }
}
function onNativeTraffic(d) {
  if (S.status !== 'on') return;
  const dm = d.down * 8 / 1e6, um = d.up * 8 / 1e6;
  S.down.push(dm); S.up.push(um); if (S.down.length > N) { S.down.shift(); S.up.shift(); }
  S.session.down += d.down; S.session.up += d.up; S.today.down += d.down; S.today.up += d.up; S.today.secs += 1;
  if (S.tab === 'home') updateLive();
  if (S.today.secs % 5 === 0) save();
}
function disconnect(silent) {
  clearTimeout(S.connTimer);
  if (Native && S.status !== 'off' && S.native) { S.quietStop = !!silent; S.native = null; Native.stop(); return; }
  const was = S.status; S.status = 'off'; applyStateClass(); renderHome();
  if (was !== 'off') log(t('Отключено'));
  if (!silent && was === 'on') toast(t('VPN отключён'));
}
const toggleConnect = () => (S.status === 'off' ? connect() : disconnect());
function reconnect() {
  if (Native && S.native) { S.pendingConnect = true; disconnect(true); return; }
  disconnect(true); setTimeout(connect, 150);
}
function applyStateClass() {
  const p = $('#phone');
  p.classList.toggle('is-on', S.status === 'on');
  p.classList.toggle('is-connecting', S.status === 'connecting');
}
const N = 40;
function nextSpeed(v, min, max) {
  const mean = (min + max) * 0.4;
  v += (mean - v) * 0.15 + rand(-0.12, 0.12) * max;
  if (Math.random() < 0.05) v += rand(0.15, 0.35) * max;
  return clamp(v, min, max);
}
function seedSpeeds() { S.down = []; S.up = []; let d = 12, u = 3; for (let i = 0; i < N; i++) { d = nextSpeed(d, 4, 45); u = nextSpeed(u, 0.8, 12); S.down.push(d); S.up.push(u); } }

/* ================= Главная ================= */
function renderHome() {
  const st = S.status, c = current();
  const title = st === 'on' ? `<span class="shield">${I.shieldCheck}</span>${t('Подключено')}` : st === 'connecting' ? `<span class="dots">${t('Подключение')}</span>` : t('Не подключено');
  const sub = st === 'on' ? '' : st === 'connecting' ? (c ? esc(c.server.label) : '') : t('Нажмите, чтобы защитить соединение');
  const list = [...S.subs].sort((a, b) => (b.pinned - a.pinned));
  const allCollapsed = S.subs.length && S.subs.every(s => s.collapsed);

  $('#home').innerHTML = `
    <header class="topbar">
      <div class="brand">${LOGO}<span>${APP.name} <b>${APP.suffix}</b></span></div>
      <button class="icon-btn add-btn" data-action="add" aria-label="${t('Добавить подписку')}">${I.plus}</button>
    </header>
    <section class="hero compact">
      <div class="hero-bg"><div class="globe"></div><div class="globe-rim"></div><div class="hero-glow"></div></div>
      <button class="power" data-action="connect" aria-label="${t('Подключение')}">${I.power}</button>
    </section>
    <div class="status">
      <div class="status-title">${title}</div>
      ${st === 'on' ? `<div class="timer" id="timer">${fmtTime((Date.now() - S.connectedAt) / 1000)}</div>` : `<div class="status-sub">${sub}</div>`}
      ${c ? `<button class="cur-server" data-action="scroll-sel">${flag(c.server.cc)}<span>${c.auto ? t('Авто') + ' · ' : ''}<bdi>${esc(c.server.name)}</bdi></span></button>` : ''}
    </div>
    ${st === 'on' ? `
      <div class="card live">
        <div class="live-item"><span class="speed-ic down">${I.down}</span><div><div class="speed-val" id="sp-down">0</div><div class="speed-lbl">${t('Мбит/с')}</div></div></div>
        <canvas id="speed-chart"></canvas>
        <div class="live-item"><span class="speed-ic up">${I.up}</span><div><div class="speed-val" id="sp-up">0</div><div class="speed-lbl">${t('Мбит/с')}</div></div></div>
      </div>` : ''}

    ${S.subs.length ? `
      <div class="list-tools">
        <button data-action="ping-all">${I.gauge}${t('Проверить пинг')}</button>
        <button data-action="collapse-all">${allCollapsed ? t('Развернуть все') : t('Свернуть все')}</button>
      </div>
      ${list.map(subCard).join('')}
    ` : emptyState()}
  `;
  if (st === 'on') updateLive();
}

function emptyState() {
  return `<div class="card empty-card">
    <div class="empty-ic">${I.link}</div>
    <div class="empty-t">${t('Добавьте подписку')}</div>
    <div class="empty-s">${t('Вставьте ссылку от вашего VPN-провайдера: серверы, срок и трафик подтянутся автоматически')}</div>
    <button class="btn-primary" data-action="add">${I.plus}${t('Добавить подписку')}</button>
    <button class="btn-link" data-action="demo">${t('Посмотреть на демо-подписке')}</button>
  </div>`;
}

// Интервал: если провайдер задал свой (profile-update-interval) — берём его
const updateHours = sub => sub.interval || S.settings.updateHours;
function subMeta(sub) {
  const parts = [fmtDT(sub.updatedAt)];
  if (sub.url && S.settings.autoUpdateOn) parts.push(t('Автообновление — {n} ч', { n: updateHours(sub) }));
  return parts.join(' · ');
}
function sortedServers(sub) {
  const arr = [...sub.servers];
  if (S.settings.sort === 'ping') arr.sort((a, b) => (a.ping > 0 ? a.ping : 1e9) - (b.ping > 0 ? b.ping : 1e9));
  if (S.settings.sort === 'alpha') arr.sort((a, b) => a.name.localeCompare(b.name, I18N.locale()));
  return arr;
}
function subInfo(sub) {
  const i = sub.info; if (!i) return '';
  const out = [];
  if (i.total) {
    const pct = clamp(i.used / i.total * 100, 0, 100);
    out.push(`<div class="quota ${pct > 90 ? 'warn' : ''}"><div class="quota-bar"><i style="width:${pct}%"></i></div><span>${t('{used} из {total}', { used: fmtBytes(i.used), total: fmtBytes(i.total) })}</span></div>`);
  }
  if (i.expire) {
    const days = Math.ceil((i.expire * 1000 - Date.now()) / 86400000);
    const cls = days <= 0 ? 'bad' : days <= 3 ? 'warn' : '';
    const txt = days <= 0 ? t('Подписка истекла') : days <= 3 ? t('Истекает через {n} дн.', { n: days }) : t('Активна до {d}', { d: fmtDate(i.expire * 1000) });
    out.push(`<span class="expire ${cls}">${I.clock}${txt}</span>`);
  }
  return out.length ? `<div class="sub-info">${out.join('')}</div>` : '';
}
function subCard(sub) {
  const busy = S.busy.has(sub.id);
  const selSub = S.sel && S.sel.sub === sub.id;
  const best = bestOf(sub);
  const autoSel = selSub && S.sel.srv === 'auto';
  const ann = announceText(sub);
  return `<div class="card sub ${sub.collapsed ? 'collapsed' : ''}" id="card-${sub.id}">
    <div class="sub-head">
      <button class="sub-toggle" data-action="collapse" data-id="${sub.id}">${I.chevDown}</button>
      <div class="row-main" data-action="collapse" data-id="${sub.id}">
        <div class="sub-name">${sub.pinned ? `<span class="pin">${I.pin}</span>` : ''}<bdi>${esc(subName(sub))}</bdi><span class="count">${sub.servers.length}</span></div>
        <div class="row-sub">${subMeta(sub)}</div>
      </div>
      ${sub.url ? `<button class="hbtn ${busy ? 'spinning' : ''}" data-action="refresh" data-id="${sub.id}" aria-label="${t('Обновить')}">${I.refresh}</button>` : ''}
      <button class="hbtn" data-action="ping-sub" data-id="${sub.id}" aria-label="${t('Пинг')}">${I.gauge}</button>
      <button class="hbtn" data-action="sub-menu" data-id="${sub.id}" aria-label="${t('Ещё')}">${I.more}</button>
    </div>
    <div class="sub-body">
      ${subInfo(sub)}
      ${ann ? `<div class="announce">${I.info}<span>${esc(ann)}</span></div>` : ''}
      <div class="row ${autoSel ? 'selected' : ''}" data-action="select" data-id="${sub.id}|auto">
        <span class="flag auto">${I.bolt}</span>
        <div class="row-main"><div class="row-title">${t('Автовыбор')}</div><div class="row-sub">${t('Лучший по пингу')}${best && best.ping > 0 ? ` · <bdi>${esc(best.name)}</bdi>` : ''}</div></div>
        <span class="radio ${autoSel ? 'on' : ''}"></span>
      </div>
      ${sortedServers(sub).map(x => {
        const sel = selSub && S.sel.srv === x.id;
        return `<div class="row ${sel ? 'selected' : ''}" data-action="select" data-id="${sub.id}|${x.id}">
          ${flag(x.cc)}
          <div class="row-main"><div class="row-title"><bdi>${esc(x.name)}</bdi></div>${sub.hideDetails ? '' : `<div class="row-sub proto"><bdi>${esc(x.label)}</bdi></div>`}</div>
          <div class="ping-col">${pingText(x, pinging.has(x.id))}${bars(x.ping)}</div>
          <span class="radio ${sel ? 'on' : ''}"></span>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function updateLive() {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('sp-down', fmt1(S.down[S.down.length - 1] || 0));
  set('sp-up', fmt1(S.up[S.up.length - 1] || 0));
  set('timer', fmtTime((Date.now() - S.connectedAt) / 1000));
  drawChart();
}
function drawChart() {
  const c = document.getElementById('speed-chart'); if (!c) return;
  const dpr = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight; if (!w) return;
  if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const max = Math.max(10, ...S.down, ...S.up) * 1.12;
  const cs = getComputedStyle(document.documentElement);
  const line = (arr, color) => {
    const step = w / (N - 1), off = N - arr.length;
    const pts = arr.map((v, i) => [(i + off) * step, h - 3 - (v / max) * (h - 6)]);
    const path = () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [x, y] = pts[i]; ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); } ctx.lineTo(...pts[pts.length - 1]); };
    path(); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, color + '55'); g.addColorStop(1, color + '00'); ctx.fillStyle = g; ctx.fill();
    path(); ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.shadowColor = color; ctx.shadowBlur = 6; ctx.stroke(); ctx.shadowBlur = 0;
  };
  line(S.up, cs.getPropertyValue('--accent-2').trim() || '#a78bfa');
  line(S.down, cs.getPropertyValue('--green').trim() || '#22e6a0');
}

/* ================= Статистика ================= */
function seeded(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function renderStats() {
  const days = S.period === 'week' ? 7 : 30, r = seeded(days === 7 ? 42 : 99), now = new Date(), data = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now); d.setDate(now.getDate() - i);
    if (i === 0) data.push({ d, down: S.today.down, up: S.today.up, secs: S.today.secs });
    else { const down = r() * 2.2e9 + 2e8; data.push({ d, down, up: down * (0.18 + r() * 0.15), secs: r() * 14000 + 1800 }); }
  }
  const tot = data.reduce((a, x) => ({ down: a.down + x.down, up: a.up + x.up, secs: a.secs + x.secs }), { down: 0, up: 0, secs: 0 });
  const max = Math.max(...data.map(x => x.down + x.up), 1);
  const W = 320, H = 150, gap = days === 7 ? 14 : 3, bw = (W - gap * (days - 1)) / days;
  const wd = d => d.toLocaleDateString(I18N.locale(), { weekday: 'short' });
  const barsSvg = data.map((x, i) => {
    const hx = i * (bw + gap), hd = (x.down / max) * (H - 20), hu = (x.up / max) * (H - 20);
    const label = days === 7 || i % 5 === 4 ? `<text x="${hx + bw / 2}" y="${H + 14}" text-anchor="middle" font-size="10" fill="var(--muted)">${days === 7 ? wd(x.d) : x.d.toLocaleDateString(I18N.locale(), { day: 'numeric' })}</text>` : '';
    return `<rect x="${hx}" y="${H - hd - hu}" width="${bw}" height="${hd}" rx="${Math.min(4, bw / 2)}" fill="url(#gDown)"/><rect x="${hx}" y="${H - hu}" width="${bw}" height="${hu}" rx="${Math.min(3, bw / 2)}" fill="var(--accent-2)" opacity=".9"/>${label}`;
  }).join('');
  $('#stats').innerHTML = `
    <div class="page-title">${t('Статистика')}</div>
    <div class="seg">
      <button class="${S.period === 'week' ? 'active' : ''}" data-action="period" data-id="week">${t('Неделя')}</button>
      <button class="${S.period === 'month' ? 'active' : ''}" data-action="period" data-id="month">${t('Месяц')}</button>
    </div>
    <div class="kpis">
      <div class="card kpi"><div class="kpi-lbl" style="color:var(--green)">${I.down}<span style="color:var(--muted)">${t('Загружено')}</span></div><div class="kpi-val">${fmtBytes(tot.down)}</div></div>
      <div class="card kpi"><div class="kpi-lbl" style="color:var(--accent-2)">${I.up}<span style="color:var(--muted)">${t('Отправлено')}</span></div><div class="kpi-val">${fmtBytes(tot.up)}</div></div>
      <div class="card kpi wide"><div><div class="kpi-lbl">${I.clock}${t('Время под защитой')}</div><div class="kpi-val">${fmtDur(tot.secs)}</div></div><span class="item-ic">${I.shieldCheck}</span></div>
    </div>
    <div class="card chart-card">
      <div class="stats-head"><span>${t('Трафик по дням')}</span><span class="legend"><span><i style="background:var(--green)"></i>${t('Загрузка')}</span><span><i style="background:var(--accent-2)"></i>${t('Отдача')}</span></span></div>
      <svg viewBox="0 0 ${W} ${H + 18}" preserveAspectRatio="none">
        <defs><linearGradient id="gDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22e6a0"/><stop offset="1" stop-color="#0fb07a"/></linearGradient></defs>
        ${[0.25, 0.5, 0.75].map(k => `<line x1="0" x2="${W}" y1="${H - (H - 20) * k}" y2="${H - (H - 20) * k}" stroke="var(--line-2)" stroke-dasharray="3 4"/>`).join('')}
        ${barsSvg}
      </svg>
    </div>
    <div class="note">${t('Сегодня')}: ↓ ${fmtBytes(S.today.down)} · ↑ ${fmtBytes(S.today.up)} · ${fmtDur(S.today.secs)}</div>
  `;
}

/* ================= Настройки ================= */
const tgl = k => `<span class="toggle ${S.settings[k] ? 'on' : ''}"></span>`;
const chevVal = v => `${v !== '' && v != null ? `<span class="item-val">${esc(v)}</span>` : ''}<span class="chev">${I.chev}</span>`;
const item = (icon, title, sub, right, action, id = '', cls = '') =>
  `<div class="item ${cls}" data-action="${action}" data-id="${id}"><span class="item-ic">${icon}</span><div class="row-main"><div class="row-title">${title}</div>${sub ? `<div class="row-sub">${sub}</div>` : ''}</div>${right}</div>`;
const labelOf = (arr, v) => t((arr.find(o => o.value === v) || {}).label || String(v));
let advOpen = false;
function renderSettings() {
  const st = S.settings;
  $('#settings').innerHTML = `
    <div class="page-title">${t('Настройки')}</div>
    <div class="section-label">${t('Подключение|раздел')}</div>
    <div class="card list">
      ${DESKTOP ? '' : item(I.shieldX, 'Kill Switch', t('Блокировать интернет, если VPN упал'), Native ? chevVal('') : tgl('killswitch'), 'toggle', 'killswitch')}
      ${item(I.route, t('Маршрутизация'), labelOf(ROUTING, st.routing), chevVal(''), 'routing')}
      ${DESKTOP ? '' : item(I.split, t('Приложения без VPN'), Native ? (st.splitPkgs.length ? t('Без VPN: {n}', { n: st.splitPkgs.length }) : t('Все приложения через VPN')) : st.splitOff.length ? SPLIT_APPS.filter(a => st.splitOff.includes(a.id)).map(a => t(a.name)).join(', ') : t('Все приложения через VPN'), chevVal(''), 'split')}
      ${item(I.ban, t('Блокировка рекламы'), t('Реклама и трекеры на уровне DNS'), tgl('adblock'), 'toggle', 'adblock')}
    </div>
    <div class="section-label">${t('Обновление подписок')}</div>
    <div class="card list">
      ${item(I.refresh, t('Автообновление'), t('Пока приложение работает'), tgl('autoUpdateOn'), 'toggle', 'autoUpdateOn')}
      ${st.autoUpdateOn ? item(I.clock, t('Интервал обновления'), t('Если провайдер не задал свой'), chevVal(t('{n} ч', { n: st.updateHours })), 'interval') : ''}
      ${item(I.info, t('Уведомлять об обновлении'), t('Показывать, когда пришли новые серверы'), tgl('notifyUpdate'), 'toggle', 'notifyUpdate')}
    </div>
    <div class="section-label">${t('При запуске приложения')}</div>
    <div class="card list">
      ${item(I.refresh, t('Обновлять подписки'), '', tgl('updateOnOpen'), 'toggle', 'updateOnOpen')}
      ${item(I.gauge, t('Проверять пинг'), '', tgl('pingOnOpen'), 'toggle', 'pingOnOpen')}
      ${item(I.play, t('Подключаться'), '', tgl('connectOnOpen'), 'toggle', 'connectOnOpen')}
      ${st.connectOnOpen ? item(I.bolt, t('Подключаться к'), '', chevVal(labelOf(CONNECT_TO, st.connectTo)), 'connectto') : ''}
    </div>
    <div class="section-label">${t('Список серверов')}</div>
    <div class="card list">
      ${item(I.layers, t('Сортировка'), '', chevVal(labelOf(SORTS, st.sort)), 'sort')}
      ${item(I.gauge, t('Способ проверки пинга'), labelOf(PING_METHODS, st.pingMethod), chevVal(''), 'pingmethod')}
    </div>
    <div class="section-label">${t('Запрос подписки')}</div>
    <div class="card list">
      ${item(I.ip, t('Отправлять HWID'), t('Провайдер получит ID устройства и версию Android — без личных данных. Нужен для лимита устройств'), tgl('sendHwid'), 'toggle', 'sendHwid')}
      <div class="item static"><span class="item-ic">${I.clock}</span><div class="row-main"><div class="row-title">${t('Тайм-аут запроса')} <b id="timeout-val" class="accent">${t('{n} сек', { n: st.timeout })}</b></div>
        <input type="range" id="timeout" class="range" min="5" max="15" step="1" value="${st.timeout}" style="--v:${st.timeout}" />
        <div class="range-lbl"><span>${t('{n} сек', { n: 5 })}</span><span>${t('{n} сек', { n: 15 })}</span></div></div></div>
      ${item(I.file, 'User-Agent', `<span class="mono">${esc(userAgent())}</span>`, `<span class="chev">${I.copy}</span>`, 'copy-ua')}
    </div>
    <div class="section-label">${t('Интерфейс')}</div>
    <div class="card list">
      ${item(I.moon, t('Тема'), '', chevVal(st.theme === 'dark' ? t('Тёмная') : t('Светлая')), 'theme')}
      ${item(I.lang, t('Язык'), '', chevVal(I18N.label(st.lang)), 'lang')}
    </div>
    <button class="adv-toggle ${advOpen ? 'open' : ''}" data-action="adv">${I.layers}<span>${t('Для продвинутых')}</span>${I.chevDown}</button>
    ${advOpen ? `<div class="card list">
      ${item(I.scissors, t('Фрагментация'), t('Помогает обходить DPI-блокировки'), tgl('fragment'), 'toggle', 'fragment')}
      ${item(I.merge, 'Mux', t('Несколько потоков в одном соединении'), tgl('mux'), 'toggle', 'mux')}
      ${item(I.ip, t('Предпочтительный тип IP'), '', chevVal(labelOf(IPTYPES, st.ipType)), 'iptype')}
      ${item(I.dns, 'DNS', labelOf(DNS, st.dns) + ' · ' + st.dns, chevVal(''), 'dns')}
      ${item(I.lan, t('Подключения из LAN'), t('SOCKS/HTTP на порту {port} для других устройств', { port: st.socksPort }), tgl('lan'), 'toggle', 'lan')}
    </div>` : ''}
    <div class="section-label">${t('Прочее')}</div>
    <div class="card list">
      ${item(I.file, t('Логи'), t('Журнал подключений и ошибок'), chevVal(''), 'logs')}
      ${item(I.info, t('О приложении'), t('Версия {v}', { v: APP.version }), chevVal(''), 'about')}
      ${item(I.reset, t('Сброс'), t('Удалить подписки и настройки'), chevVal(''), 'reset', '', 'danger')}
    </div>
    <div class="version">${APP.name} ${APP.suffix} · v${APP.version}</div>
  `;
}

/* ================= Шторки ================= */
let sheetPick = null;
function openSheet(html, onPick) {
  sheetPick = onPick || null;
  $('#sheet').innerHTML = `<div class="sheet-handle"></div>${html}`;
  $('#sheet').classList.add('open'); $('#sheet-backdrop').classList.add('open');
}
function closeSheet() { $('#sheet').classList.remove('open'); $('#sheet-backdrop').classList.remove('open'); sheetPick = null; }
// options: { value, label, sub, raw } — raw: не переводить подпись (названия языков)
function choiceSheet(title, sub, options, cur, onPick) {
  const tr = (o, s) => (s == null ? s : o.raw ? s : t(s));
  openSheet(`<div class="sheet-title">${title}</div>${sub ? `<div class="sheet-sub">${sub}</div>` : '<div style="height:8px"></div>'}
    ${options.map(o => `<button class="opt ${o.value === cur ? 'active' : ''}" data-action="pick" data-id="${o.value}">
      <div class="row-main"><div class="row-title">${tr(o, o.label) || o.value}</div>${o.sub ? `<div class="row-sub">${tr(o, o.sub)}</div>` : ''}</div>
      ${o.value === cur ? `<span class="check">${I.check}</span>` : ''}</button>`).join('')}`, v => onPick(options.find(o => String(o.value) === v).value));
}
function menuSheet(title, items) {
  openSheet(`${title ? `<div class="sheet-title">${title}</div><div style="height:8px"></div>` : ''}
    ${items.map(([icon, label, act, id, cls]) => `<button class="menu-item ${cls || ''}" data-action="${act}" data-id="${id || ''}">${icon}<span>${label}</span></button>`).join('')}`);
}
function addSheet() {
  openSheet(`<div class="sheet-title">${t('Добавить')}</div>
    <div class="sheet-sub">${t('Ссылка на подписку (https://…) или на сервер (vless://, vmess://, trojan://, ss://, hysteria2://)')}</div>
    <textarea id="add-input" class="field ltr" rows="3" placeholder="https://… vless://…"></textarea>
    <div class="add-actions">
      <button class="btn-ghost" data-action="paste">${I.clipboard}${t('Вставить')}</button>
      <button class="btn-ghost" data-action="qr">${I.qr}${t('QR-код')}</button>
    </div>
    <button class="btn-primary mt14" data-action="add-submit">${t('Добавить')}</button>
    <button class="btn-link" data-action="demo">${t('Добавить демо-подписку')}</button>`);
  setTimeout(() => $('#add-input')?.focus(), 300);
}
function subMenu(id) {
  const sub = subById(id); if (!sub) return;
  menuSheet(esc(subName(sub)), [
    ...(sub.url ? [[I.refresh, t('Обновить подписку'), 'refresh', id]] : []),
    [I.gauge, t('Проверить пинг'), 'ping-sub', id],
    [I.edit, t('Редактировать'), 'edit-sub', id],
    [I.route, t('Маршрутизация'), 'routing'],
    [I.pin, sub.pinned ? t('Открепить') : t('Закрепить сверху'), 'pin', id],
    ...(sub.url && sub.url !== 'demo' ? [[I.copy, t('Скопировать ссылку'), 'copy-url', id]] : []),
    [I.trash, t('Удалить'), 'delete-sub', id, 'danger'],
  ]);
}
// Редактирование подписки: опции + название и ссылка
let editDraft = null;
function editSubSheet(id) {
  const sub = subById(id);
  if (!editDraft || editDraft.id !== id) editDraft = { id, hideDetails: !!sub.hideDetails, allowInsecure: !!sub.allowInsecure, sendHwid: sub.sendHwid !== false };
  const d = editDraft, name = subName(sub);
  const opt = (key, title, sub2, disabled) => `<div class="item ${disabled ? 'disabled' : ''}" data-action="${disabled ? 'noop-hint' : 'edit-toggle'}" data-id="${key}">
    <div class="row-main"><div class="row-title">${title}</div>${sub2 ? `<div class="row-sub">${sub2}</div>` : ''}</div>
    <span class="toggle ${d[key] ? 'on' : ''}"></span></div>`;
  openSheet(`<div class="sheet-title">${t('Редактирование подписки')}</div>
    <div class="section-label">${t('Опции')}</div>
    <div class="card list">
      ${opt('hideDetails', t('Скрывать детали серверов'), t('Не показывать протокол под названием'))}
      ${opt('allowInsecure', t('Разрешать небезопасные'), t('Не проверять TLS-сертификат сервера. Включайте, только если провайдер просит'))}
      ${opt('sendHwid', t('Отправлять HWID'), S.settings.sendHwid ? t('Нужен, если провайдер ограничивает число устройств') : t('Выключено глобально в настройках'), !S.settings.sendHwid)}
    </div>
    <div class="section-label">${t('Название и ссылка')}</div>
    <label class="field-wrap"><input id="edit-name" class="field" value="${esc(name)}" maxlength="25" placeholder="${t('Название')}" />
      <button class="clear" data-action="clear-field" data-id="edit-name">${I.plus}</button></label>
    <div class="counter"><span id="edit-count">${name.length}</span> / 25</div>
    ${sub.url && sub.url !== 'demo' ? `<label class="field-wrap"><input id="edit-url" class="field ltr" value="${esc(sub.url)}" placeholder="https://…" />
      <button class="clear" data-action="clear-field" data-id="edit-url">${I.plus}</button></label>` : ''}
    <button class="btn-primary mt14" data-action="edit-save" data-id="${id}">${t('Сохранить')}</button>`);
}
function confirmSheet(title, text, btn, action, id) {
  openSheet(`<div class="sheet-title">${title}</div><div class="sheet-sub">${text}</div>
    <button class="btn-danger" data-action="${action}" data-id="${id || ''}">${btn}</button>
    <button class="btn-ghost mt14" data-action="close-sheet">${t('Отмена')}</button>`);
}
let appList = null, appQuery = '';
async function splitSheet() {
  if (Native) {
    if (!appList) {
      openSheet(`<div class="sheet-title">${t('Приложения без VPN')}</div><div class="sheet-sub">${t('Загружаем список приложений…')}</div>`);
      try { appList = await Native.apps(); } catch (e) { appList = []; log(e.message, 'err'); }
    }
    const off = new Set(S.settings.splitPkgs), q = appQuery.toLowerCase();
    const apps = appList.filter(a => !q || a.name.toLowerCase().includes(q) || a.pkg.includes(q))
      .sort((a, b) => (off.has(b.pkg) - off.has(a.pkg)) || a.name.localeCompare(b.name));
    const wasOpen = $('#sheet').classList.contains('open') && $('#app-search');
    const rows = apps.map(a => `<div class="item" data-action="split-pkg" data-id="${esc(a.pkg)}">
      ${a.icon ? `<img class="app-av" src="data:image/png;base64,${a.icon}" alt="" />` : `<span class="app-av" style="background:var(--accent)">${esc([...a.name][0] || '?')}</span>`}
      <div class="row-main"><div class="row-title">${esc(a.name)}</div><div class="row-sub ltr">${esc(a.pkg)}</div></div>
      <span class="toggle ${off.has(a.pkg) ? 'on' : ''}"></span></div>`).join('');
    if (wasOpen) { $('#app-rows').innerHTML = rows; return; }
    openSheet(`<div class="sheet-title">${t('Приложения без VPN')}</div>
      <div class="sheet-sub">${t('Отмеченные приложения будут работать напрямую, мимо VPN')}</div>
      <input id="app-search" class="field" placeholder="${t('Поиск')}" value="${esc(appQuery)}" />
      <div class="card list mt14" id="app-rows">${rows}</div>`);
    return;
  }
  const off = new Set(S.settings.splitOff);
  openSheet(`<div class="sheet-title">${t('Приложения без VPN')}</div>
    <div class="sheet-sub">${t('Отмеченные приложения будут работать напрямую. В APK здесь будет полный список установленных приложений.')}</div>
    <div class="card list">${SPLIT_APPS.map(a => `<div class="item" data-action="split-app" data-id="${a.id}">
      <span class="app-av" style="background:${a.color}">${[...t(a.name)][0]}</span>
      <div class="row-main"><div class="row-title">${t(a.name)}</div><div class="row-sub">${t(a.sub)}</div></div>
      <span class="toggle ${off.has(a.id) ? 'on' : ''}"></span></div>`).join('')}</div>`);
}
function logsSheet() {
  const rows = S.logs.slice(-120).reverse().map(l => `<div class="log ${l.lvl}"><span>${l.t}</span>${esc(l.msg)}</div>`).join('');
  openSheet(`<div class="sheet-title">${t('Логи')}</div><div style="height:8px"></div>
    <div class="logs">${rows || `<div class="log">${t('Пока пусто')}</div>`}</div>
    ${Native ? `<div class="sheet-sub mt14">${t('Журнал ядра Xray')}</div><pre class="logs core-log ltr">${esc(Native.coreLog().split('\n').slice(-150).join('\n'))}</pre>` : ''}
    <div class="add-actions mt14"><button class="btn-ghost" data-action="copy-logs">${I.copy}${t('Копировать')}</button><button class="btn-ghost" data-action="clear-logs">${I.trash}${t('Очистить')}</button></div>`);
}
function aboutSheet() {
  openSheet(`<div class="about-logo">${LOGO}</div>
    <div class="sheet-title" style="text-align:center">${APP.name} ${APP.suffix}</div>
    <div class="sheet-sub" style="text-align:center">${t('Версия {v}', { v: APP.version })} · ${t('ядро Xray')}</div>
    <div class="card list">
      ${item(I.refresh, t('Проверить обновления'), updateInfo ? t('Доступна версия {v}', { v: updateInfo.version }) : '', chevVal(''), 'check-update')}
      ${APP.repo ? item(I.link, t('Сайт и исходный код'), `github.com/${APP.repo}`, chevVal(''), 'open-site') : ''}
      ${item(I.shield, t('Политика конфиденциальности'), '', chevVal(''), 'privacy')}
      ${item(I.file, t('Лицензии открытого ПО'), '', chevVal(''), 'licenses')}
    </div>`);
}

/* ================= Обновление приложения (релизы GitHub) ================= */
let updateInfo = null, updating = false;
const verNum = v => String(v || '').replace(/^v/i, '').split(/[.-]/).slice(0, 3).map(n => parseInt(n, 10) || 0);
const isNewer = (a, b) => { const x = verNum(a), y = verNum(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
// Под какой процессор нужен APK: имя файла содержит arm64 / armv7 / x86_64
function abiTag() {
  const abi = DEVICE.abi || '';
  return abi.includes('arm64') ? 'arm64' : abi.includes('armeabi') ? 'armv7' : abi.includes('x86_64') ? 'x86_64' : 'arm64';
}
async function checkUpdate(manual) {
  if (!APP.repo) { if (manual) toast(t('Обновления появятся после публикации на GitHub')); return; }
  if (manual) toast(t('Проверяем обновления…'));
  try {
    const url = `https://api.github.com/repos/${APP.repo}/releases/latest`;
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': userAgent() };
    const r = Native ? await Native.httpGet(url, headers, 10) : await fetch(url, { headers: { Accept: headers.Accept } }).then(async x => ({ status: x.status, body: await x.text() }));
    if (r.status !== 200) throw new Error('HTTP ' + r.status);
    const rel = JSON.parse(r.body);
    S.settings.lastUpdateCheck = Date.now(); save();
    const version = String(rel.tag_name || '').replace(/^v/i, '');
    const ext = DESKTOP ? /windows.*\.exe$/i : /\.apk$/i;
    const files = (rel.assets || []).filter(a => ext.test(a.name));
    const asset = DESKTOP ? files[0] : files.find(a => a.name.includes(abiTag())) || files[0];
    if (!isNewer(version, APP.version) || !asset) {
      updateInfo = null;
      if (manual) toast(t('У вас последняя версия'));
      return;
    }
    updateInfo = { version, notes: rel.body || '', url: asset.browser_download_url, name: asset.name, size: asset.size, page: rel.html_url };
    log(t('Доступна версия {v}', { v: version }));
    updateSheet();
  } catch (e) {
    log(t('Не удалось проверить обновления: {e}', { e: e.message }), 'err');
    if (manual) toast(t('Не удалось проверить обновления'));
  }
}
function updateSheet() {
  const u = updateInfo; if (!u) return;
  openSheet(`<div class="about-logo">${LOGO}</div>
    <div class="sheet-title" style="text-align:center">${t('Доступна версия {v}', { v: esc(u.version) })}</div>
    <div class="sheet-sub" style="text-align:center">${t('Сейчас установлена {v}', { v: esc(APP.version) })} · ${fmtBytes(u.size)}</div>
    ${u.notes ? `<div class="card release-notes">${esc(u.notes.slice(0, 1200))}</div>` : ''}
    <button class="btn-primary mt14" id="upd-btn" data-action="do-update">${updating ? t('Загрузка…') : t('Скачать и установить')}</button>
    <button class="btn-ghost mt14" data-action="close-sheet">${t('Позже')}</button>`);
}
function doUpdate() {
  const u = updateInfo; if (!u || updating) return;
  if (!Native) { window.open(u.page || u.url, '_blank'); return; }
  updating = true; Native.installUpdate(u.url, u.name);
  const b = $('#upd-btn'); if (b) b.textContent = t('Загрузка…');
}
function onUpdateEvent(d) {
  const b = $('#upd-btn');
  if (d.state === 'progress') { if (b) b.textContent = t('Загрузка… {p}%', { p: d.p }); }
  else if (d.state === 'done') { updating = false; if (b) b.textContent = t('Установить'); }
  else if (d.state === 'error') { updating = false; if (b) b.textContent = t('Скачать и установить'); toast(t('Не удалось скачать обновление')); log(d.error || 'update error', 'err'); }
}

/* ================= Документы ================= */
function privacySheet() {
  openSheet(`<div class="sheet-title">${t('Политика конфиденциальности')}</div>
    <div class="card doc">${esc(I18N.code() === 'ru' ? PRIVACY_RU : t('PRIVACY_TEXT'))}</div>`);
}
const PRIVACY_RU = `ASD VPN не собирает и не передаёт разработчику никаких данных. У приложения нет своих серверов, аналитики и рекламы.

Что хранится на устройстве: ваши подписки, серверы, настройки и статистика трафика. Всё это остаётся только на телефоне и удаляется вместе с приложением или кнопкой «Сбросить».

Что видит провайдер подписки: при обновлении подписки приложение обращается к адресу, который вы добавили. Провайдер видит ваш IP-адрес и User-Agent. Если включено «Отправлять HWID», он также получает случайный идентификатор устройства, модель телефона и версию Android: по ним провайдеры ограничивают число устройств. Это можно отключить в настройках.

Трафик через VPN идёт на серверы вашего провайдера. За их работу и обработку данных на них отвечает провайдер.

Проверка обновлений: раз в сутки приложение запрашивает страницу последнего релиза на GitHub. GitHub видит ваш IP-адрес.

Список установленных приложений используется только для экрана «Приложения без VPN» и никуда не отправляется.`;
const LICENSES = [
  ['Xray-core', 'MPL-2.0', 'https://github.com/XTLS/Xray-core'],
  ['AndroidLibXrayLite (libv2ray)', 'LGPL-3.0', 'https://github.com/2dust/AndroidLibXrayLite'],
  ['v2fly/domain-list-community (geosite.dat)', 'MIT', 'https://github.com/v2fly/domain-list-community'],
  ['v2fly/geoip (geoip.dat)', 'CC BY-SA 4.0', 'https://github.com/v2fly/geoip'],
  ['AndroidX WebKit', 'Apache-2.0', 'https://developer.android.com/jetpack/androidx/releases/webkit'],
];
function licensesSheet() {
  openSheet(`<div class="sheet-title">${t('Лицензии открытого ПО')}</div>
    <div class="sheet-sub">${t('ASD VPN использует эти проекты с открытым кодом. Спасибо их авторам.')}</div>
    <div class="card list">${LICENSES.map(([n, l, u]) => `<div class="item" data-action="open-url" data-id="${u}">
      <div class="row-main"><div class="row-title ltr">${n}</div><div class="row-sub ltr">${l}</div></div><span class="chev">${I.chev}</span></div>`).join('')}</div>`);
}
const openUrl = u => (Native ? Native.openUrl(u) : window.open(u, '_blank'));

/* ================= Навигация ================= */
const TABS = [['home', 'Главная', I.home], ['stats', 'Статистика', I.stats], ['settings', 'Настройки', I.settings]];
function renderTabbar() {
  $('#tabbar').innerHTML = TABS.map(([id, label, icon]) => `<button class="tab ${S.tab === id ? 'active' : ''}" data-action="tab" data-id="${id}">${icon}<span>${t(label)}</span></button>`).join('');
}
function goTab(id) {
  S.tab = id;
  document.querySelectorAll('.screen').forEach(el => el.classList.toggle('active', el.id === id));
  renderTabbar();
  ({ home: renderHome, stats: renderStats, settings: renderSettings })[id]();
  $('#main').scrollTop = 0;
}
function applyLang() {
  I18N.set(S.settings.lang);
  document.documentElement.lang = I18N.code();
  document.documentElement.dir = I18N.dir();
  renderTabbar(); renderHome(); renderSettings(); if (S.tab === 'stats') renderStats();
}

/* ================= Действия ================= */
const setSetting = (k, v) => { S.settings[k] = v; save(); renderSettings(); closeSheet(); if (S.status === 'on') { reconnect(); toast(t('Настройки применены, переподключение…')); } };
const actions = {
  connect: toggleConnect,
  tab: goTab,
  add: addSheet,
  demo: () => { closeSheet(); if (S.subs.some(s => s.url === 'demo')) return toast(t('Демо уже добавлено')); const sub = addSubscription('demo', demoPayload()); renderHome(); pingSub(sub); },
  paste: async () => {
    try { const txt = Native ? await Native.clipboard() : await navigator.clipboard.readText(); $('#add-input').value = txt; if (txt) loadFromInput(txt); }
    catch { toast(t('Нет доступа к буферу — вставьте вручную')); }
  },
  qr: () => toast(t('Скоро')),
  'open-vpn-settings': () => { closeSheet(); Native && Native.openVpnSettings(); },
  'add-submit': () => loadFromInput($('#add-input').value),
  select: v => {
    const [sub, srv] = v.split('|');
    const changed = !S.sel || S.sel.sub !== sub || S.sel.srv !== srv;
    S.sel = { sub, srv }; save(); vibrate(8); renderHome();
    if (changed && S.status !== 'off') reconnect();
  },
  'scroll-sel': () => {
    const c = current(); if (!c) return;
    c.sub.collapsed = false; renderHome();
    document.querySelector('.sub .row.selected')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  },
  collapse: id => { const s = subById(id); s.collapsed = !s.collapsed; save(); renderHome(); },
  'collapse-all': () => { const all = S.subs.every(s => s.collapsed); S.subs.forEach(s => (s.collapsed = !all)); save(); renderHome(); },
  'ping-all': pingAll,
  'ping-sub': id => { closeSheet(); pingSub(subById(id)); },
  refresh: id => { closeSheet(); refreshSub(subById(id)); },
  'sub-menu': subMenu,
  pin: id => { const s = subById(id); s.pinned = !s.pinned; save(); closeSheet(); renderHome(); },
  'copy-url': id => { copyText(subById(id).url); closeSheet(); toast(t('Ссылка скопирована')); },
  'delete-sub': id => confirmSheet(t('Удалить подписку?'), t('«{name}» и все её серверы будут удалены из приложения.', { name: esc(subName(subById(id))) }), t('Удалить'), 'delete-ok', id),
  'delete-ok': id => {
    if (S.sel && S.sel.sub === id && S.status !== 'off') disconnect(true);
    S.subs = S.subs.filter(s => s.id !== id); ensureSelection(); save(); closeSheet(); renderHome(); toast(t('Подписка удалена'));
  },
  toggle: id => {
    if (id === 'killswitch' && Native) return killSheet();
    S.settings[id] = !S.settings[id]; save(); vibrate(8); renderSettings();
    if (['fragment', 'mux', 'adblock', 'lan'].includes(id) && S.status === 'on') { reconnect(); toast(t('Применено, переподключение…')); }
  },
  routing: () => choiceSheet(t('Маршрутизация'), t('Какой трафик отправлять через VPN'), ROUTING, S.settings.routing, v => setSetting('routing', v)),
  interval: () => {
    openSheet(`<div class="sheet-title">${t('Интервал обновления')}</div>
      <div class="sheet-sub">${t('В часах, от 1 до 730. Если провайдер указал свой интервал в подписке, используется он.')}</div>
      <input id="hours" class="field" type="number" min="1" max="730" value="${S.settings.updateHours}" />
      <div class="chips mt14">${[1, 6, 12, 24].map(h => `<button class="chip" data-action="hours-preset" data-id="${h}">${t('{n} ч', { n: h })}</button>`).join('')}</div>
      <button class="btn-primary mt14" data-action="hours-ok">${t('Сохранить')}</button>`);
  },
  'hours-preset': h => { $('#hours').value = h; },
  'hours-ok': () => {
    const h = Math.round(Number($('#hours').value));
    if (!(h >= 1 && h <= 730)) return toast(t('Введите число от 1 до 730'));
    S.settings.updateHours = h; save(); renderSettings(); closeSheet();
  },
  connectto: () => choiceSheet(t('Подключаться к'), '', CONNECT_TO, S.settings.connectTo, v => { S.settings.connectTo = v; save(); renderSettings(); closeSheet(); }),
  sort: () => choiceSheet(t('Сортировка серверов'), '', SORTS, S.settings.sort, v => { S.settings.sort = v; save(); renderSettings(); renderHome(); closeSheet(); }),
  'copy-ua': () => { copyText(userAgent()); toast(t('User-Agent скопирован')); },
  'edit-sub': id => { editDraft = null; editSubSheet(id); },
  'edit-toggle': (key, el) => { editDraft[key] = !editDraft[key]; el.querySelector('.toggle').classList.toggle('on', editDraft[key]); vibrate(8); },
  'noop-hint': () => toast(t('Сначала включите «Отправлять HWID» в настройках')),
  'clear-field': id => { const f = $('#' + id); f.value = ''; f.focus(); if (id === 'edit-name') $('#edit-count').textContent = 0; },
  'edit-save': id => {
    const sub = subById(id), d = editDraft;
    const name = $('#edit-name').value.trim();
    const urlEl = $('#edit-url'), url = urlEl ? urlEl.value.trim() : sub.url;
    if (urlEl && !/^https?:\/\//i.test(url)) return toast(t('Ссылка должна начинаться с https://'));
    if (name && name !== subName(sub)) { sub.name = name; sub.customName = true; }
    if (!name) sub.customName = false;
    Object.assign(sub, { hideDetails: d.hideDetails, allowInsecure: d.allowInsecure, sendHwid: d.sendHwid });
    const urlChanged = url !== sub.url; sub.url = url;
    save(); closeSheet(); renderHome(); toast(t('Сохранено'));
    if (urlChanged || !name) refreshSub(sub);
  },
  pingmethod: () => choiceSheet(t('Проверка пинга'), '', PING_METHODS, S.settings.pingMethod, v => { S.settings.pingMethod = v; save(); renderSettings(); closeSheet(); }),
  iptype: () => choiceSheet(t('Тип IP'), '', IPTYPES, S.settings.ipType, v => setSetting('ipType', v)),
  dns: () => choiceSheet(t('DNS-сервер'), t('Используется внутри туннеля'), DNS, S.settings.dns, v => setSetting('dns', v)),
  theme: () => choiceSheet(t('Тема'), '', [{ value: 'dark', label: 'Тёмная' }, { value: 'light', label: 'Светлая' }], S.settings.theme, v => { S.settings.theme = v; save(); applyTheme(); renderSettings(); closeSheet(); }),
  lang: () => choiceSheet(t('Язык'), '', I18N.options(), S.settings.lang, v => { S.settings.lang = v; save(); closeSheet(); applyLang(); }),
  split: splitSheet,
  'split-pkg': (pkg, el) => { const off = new Set(S.settings.splitPkgs); off.has(pkg) ? off.delete(pkg) : off.add(pkg); S.settings.splitPkgs = [...off]; save(); renderSettings(); el.querySelector('.toggle').classList.toggle('on', off.has(pkg)); vibrate(8); if (S.status === 'on') reconnect(); },
  'split-app': id => { const off = new Set(S.settings.splitOff); off.has(id) ? off.delete(id) : off.add(id); S.settings.splitOff = [...off]; save(); renderSettings(); splitSheet(); },
  adv: () => { advOpen = !advOpen; renderSettings(); },
  logs: logsSheet,
  'copy-logs': () => { copyText(S.logs.map(l => `${l.t} ${l.msg}`).concat(Native ? ['', Native.coreLog()] : []).join('\n')); toast(t('Логи скопированы')); },
  'clear-logs': () => { S.logs = []; logsSheet(); },
  about: aboutSheet,
  reset: () => confirmSheet(t('Сбросить всё?'), t('Будут удалены все подписки, серверы и настройки. Это нельзя отменить.'), t('Сбросить'), 'reset-ok'),
  'reset-ok': () => { localStorage.removeItem(KEY); location.reload(); },
  period: id => { S.period = id; renderStats(); },
  pick: id => sheetPick && sheetPick(id),
  'close-sheet': closeSheet,
  noop: () => toast(t('Скоро')),
  'check-update': () => (updateInfo ? updateSheet() : checkUpdate(true)),
  'do-update': doUpdate,
  'open-site': () => openUrl(`https://github.com/${APP.repo}`),
  'open-url': u => openUrl(u),
  privacy: privacySheet,
  licenses: licensesSheet,
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]'); if (!el) return;
  const fn = actions[el.dataset.action]; if (!fn) return;
  e.stopPropagation(); fn(el.dataset.id, el);
});
document.addEventListener('input', e => {
  if (e.target.id === 'app-search') { appQuery = e.target.value; splitSheet(); }
  if (e.target.id === 'edit-name') $('#edit-count').textContent = e.target.value.length;
  if (e.target.id === 'timeout') { S.settings.timeout = Number(e.target.value); e.target.style.setProperty('--v', e.target.value); $('#timeout-val').textContent = t('{n} сек', { n: S.settings.timeout }); save(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* ================= Тики ================= */
setInterval(() => {
  if (S.status === 'on' && !S.native) {
    const d = nextSpeed(S.down[S.down.length - 1], 4, 45), u = nextSpeed(S.up[S.up.length - 1], 0.8, 12);
    S.down.push(d); S.up.push(u); if (S.down.length > N) { S.down.shift(); S.up.shift(); }
    const bd = d * 125000, bu = u * 125000;
    S.session.down += bd; S.session.up += bu; S.today.down += bd; S.today.up += bu; S.today.secs += 1;
    if (S.tab === 'home') updateLive();
    if (S.today.secs % 5 === 0) save();
  }
  const now = new Date(); $('#clock').textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
}, 1000);
// Автообновление подписок
setInterval(() => {
  if (!S.settings.autoUpdateOn) return;
  S.subs.filter(s => s.url && Date.now() - s.updatedAt > updateHours(s) * 3600000).forEach(s => refreshSub(s, true));
}, 60000);

function fitPhone() {
  const p = $('#phone');
  if (innerWidth <= 520) { p.style.transform = ''; return; }
  p.style.transform = `scale(${Math.min(1, (innerHeight - 40) / 844, (innerWidth - 40) / 390)})`;
}
window.addEventListener('resize', () => { fitPhone(); drawChart(); });

/* ================= Android ================= */
// Kill Switch на Android включается только в системе: «Постоянная VPN» + «Блокировать без VPN»
function killSheet() {
  openSheet(`<div class="sheet-title">Kill Switch</div>
    <div class="sheet-sub">${t('Android блокирует интернет без VPN только на уровне системы. Откройте настройки VPN, нажмите на шестерёнку рядом с ASD VPN и включите «Постоянная VPN» и «Блокировать подключения без VPN».')}</div>
    <button class="btn-primary" data-action="open-vpn-settings">${t('Открыть настройки VPN')}</button>
    <button class="btn-ghost mt14" data-action="close-sheet">${t('Отмена')}</button>`);
}
// Системная кнопка «Назад»: true — обработано в приложении
window.__onBack = () => {
  if ($('#sheet').classList.contains('open')) { closeSheet(); return true; }
  if (S.tab !== 'home') { goTab('home'); return true; }
  return false;
};
if (Native) {
  Native.on('vpn', onNativeState);
  Native.on('traffic', onNativeTraffic);
  Native.on('update', onUpdateEvent);
  Native.on('resume', () => { try { const st = JSON.parse(Native.state()); if ((st.state === 'on') !== (S.status === 'on')) onNativeState(st); } catch {} });
  try { const st = JSON.parse(Native.state()); if (st.state === 'on') onNativeState(st); } catch {}
}

/* ================= Старт ================= */
function applyTheme() {
  document.documentElement.dataset.theme = S.settings.theme;
  document.querySelector('meta[name="theme-color"]').content = S.settings.theme === 'dark' ? '#0a0912' : '#f3f2fb';
  if (Native) Native.theme(S.settings.theme === 'dark' ? '#0a0912' : '#f3f2fb', S.settings.theme === 'dark');
}
fitPhone(); applyTheme(); ensureSelection(); applyLang(); goTab('home');
log(t('{app} {v} запущен', { app: `${APP.name} ${APP.suffix}`, v: APP.version }));
(async () => {
  const st = S.settings;
  if (st.updateOnOpen) await Promise.all(S.subs.filter(s => s.url).map(s => refreshSub(s, true)));
  if (st.pingOnOpen && S.subs.length) await Promise.all(S.subs.map(pingSub));
  if (Date.now() - (st.lastUpdateCheck || 0) > 86400000) checkUpdate(false);
  if (st.connectOnOpen && current() && S.status === 'off') {
    if (st.connectTo === 'best') S.sel = { sub: S.sel.sub, srv: 'auto' };
    connect();
  }
})();
