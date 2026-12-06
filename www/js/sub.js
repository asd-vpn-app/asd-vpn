'use strict';
/* =========================================================
   Подписки: загрузка и разбор.
   Формат совместим с Xray-клиентами: тело — список ссылок
   (vless://, vmess://, trojan://, ss://, hysteria2://, tuic://),
   часто в base64. Метаданные — в HTTP-заголовках:
     profile-title, subscription-userinfo, profile-update-interval,
     announce, support-url, profile-web-page-url
   ========================================================= */
const Sub = (() => {
  function b64decode(s) {
    s = s.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
  }
  function decodeHeader(v) {
    if (!v) return '';
    v = v.trim();
    if (v.toLowerCase().startsWith('base64:')) { try { return b64decode(v.slice(7)); } catch { return ''; } }
    return v;
  }
  // subscription-userinfo: upload=123; download=456; total=789; expire=1735689600
  function parseUserinfo(v) {
    if (!v) return null;
    const o = {};
    v.split(';').forEach(p => { const [k, val] = p.split('=').map(x => x && x.trim()); if (k) o[k] = Number(val) || 0; });
    const info = { used: (o.upload || 0) + (o.download || 0), total: o.total || 0, expire: o.expire || 0 };
    return info.total || info.expire ? info : null;
  }

  const WORDS = {
    'герман': 'de', 'german': 'de', 'нидерл': 'nl', 'голланд': 'nl', 'netherl': 'nl', 'финлянд': 'fi', 'finland': 'fi',
    'польш': 'pl', 'poland': 'pl', 'сша': 'us', 'usa': 'us', 'америк': 'us', 'united states': 'us', 'росси': 'ru', 'russia': 'ru',
    'великобрит': 'gb', 'англи': 'gb', 'лондон': 'gb', 'uk': 'gb', 'франц': 'fr', 'france': 'fr', 'швец': 'se', 'sweden': 'se',
    'турц': 'tr', 'turkey': 'tr', 'япон': 'jp', 'japan': 'jp', 'сингап': 'sg', 'singapore': 'sg', 'казах': 'kz', 'эстон': 'ee',
    'латв': 'lv', 'литв': 'lt', 'канад': 'ca', 'австрал': 'au', 'австри': 'at', 'швейц': 'ch', 'итал': 'it', 'испан': 'es',
    'чех': 'cz', 'армен': 'am', 'груз': 'ge', 'гонконг': 'hk', 'норвег': 'no', 'дани': 'dk', 'венгр': 'hu', 'румын': 'ro',
  };
  // Флаг-эмодзи в названии → код страны; сам эмодзи убираем из названия
  function extractCountry(name) {
    const m = name.match(/([\u{1F1E6}-\u{1F1FF}])([\u{1F1E6}-\u{1F1FF}])/u);
    if (m) {
      const cc = String.fromCharCode(m[1].codePointAt(0) - 0x1F1E6 + 97, m[2].codePointAt(0) - 0x1F1E6 + 97);
      return { cc: cc === 'uk' ? 'gb' : cc, name: name.replace(m[0], '').trim() };
    }
    const low = name.toLowerCase();
    for (const k in WORDS) if (low.includes(k)) return { cc: WORDS[k], name };
    return { cc: '', name };
  }

  const up = s => (s || '').toUpperCase();
  function parseLink(line) {
    line = line.trim();
    const m = line.match(/^([a-z0-9]+):\/\//i);
    if (!m) return null;
    const scheme = m[1].toLowerCase();
    let name = '', host = '', port = '', proto = '', transport = 'tcp', security = '';
    try {
      if (scheme === 'vmess') {
        const j = JSON.parse(b64decode(line.slice(8)));
        name = j.ps || ''; host = j.add; port = j.port; proto = 'VMess'; transport = j.net || 'tcp'; security = j.tls || '';
      } else {
        const u = new URL(line.replace(/^[a-z0-9]+:/i, 'http:'));
        name = decodeURIComponent(u.hash.slice(1)); host = u.hostname; port = u.port;
        const q = u.searchParams;
        transport = q.get('type') || q.get('transport') || 'tcp';
        security = q.get('security') || '';
        proto = { vless: 'VLESS', trojan: 'Trojan', ss: 'Shadowsocks', hysteria2: 'Hysteria2', hy2: 'Hysteria2', tuic: 'TUIC', socks: 'SOCKS', wireguard: 'WireGuard', wg: 'WireGuard' }[scheme];
        if (!proto) return null;
        if (proto === 'Hysteria2' || proto === 'TUIC') { transport = 'udp'; security = security || 'tls'; }
        if (proto === 'Shadowsocks') { transport = 'tcp'; security = ''; }
        if (proto === 'Trojan' && !security) security = 'tls';
      }
    } catch { return null; }
    const c = extractCountry(name || host || 'Сервер');
    const parts = [proto, up(transport)];
    if (security && security !== 'none') parts.push(up(security));
    return {
      id: 's' + hash(line),
      name: c.name || host, cc: c.cc, host, port,
      proto, transport, security,
      label: parts.join(' / '),
      link: line, ping: null,
    };
  }
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  // Формат JSON: массив полных конфигов Xray ({ remarks, outbounds: [...] })
  const PROTO_NAMES = { vless: 'VLESS', vmess: 'VMess', trojan: 'Trojan', shadowsocks: 'Shadowsocks', hysteria2: 'Hysteria2', hysteria: 'Hysteria2', wireguard: 'WireGuard', socks: 'SOCKS' };
  function parseJsonConfig(cfg) {
    const ob = (cfg.outbounds || []).find(o => PROTO_NAMES[o.protocol]);
    if (!ob) return null;
    const st = ob.streamSettings || {}, s = ob.settings || {};
    const peer = (s.vnext && s.vnext[0]) || (s.servers && s.servers[0]) || (s.peers && s.peers[0]) || s;
    const host = peer.address || peer.endpoint || '', port = peer.port || '';
    const transport = st.network || 'tcp', security = st.security || '';
    const c = extractCountry(cfg.remarks || host || 'Сервер');
    const parts = [PROTO_NAMES[ob.protocol], up(transport)];
    if (security && security !== 'none') parts.push(up(security));
    const raw = JSON.stringify(cfg);
    return { id: 's' + hash(raw), name: c.name || host, cc: c.cc, host, port, proto: PROTO_NAMES[ob.protocol], transport, security, label: parts.join(' / ') + ' | JSON', config: raw, ping: null };
  }

  function parseBody(text) {
    text = (text || '').trim();
    const seen = new Set();
    const uniq = arr => arr.filter(s => s && !seen.has(s.id) && seen.add(s.id));
    if (text.startsWith('[') || text.startsWith('{')) {
      try { const j = JSON.parse(text); return uniq((Array.isArray(j) ? j : [j]).map(parseJsonConfig)); } catch { /* не JSON */ }
    }
    if (!text.includes('://')) { try { text = b64decode(text); } catch { return []; } }
    return uniq(text.split(/\r?\n/).map(parseLink));
  }

  // opts: { userAgent, headers, timeout (сек) }
  async function request(url, opts) {
    const headers = Object.assign({ 'User-Agent': opts.userAgent }, opts.headers);
    // 1) В APK — нативный HTTP (без ограничений CORS)
    if (window.NativeHttp) return window.NativeHttp.get(url, headers, opts.timeout);
    // 2) В браузере на localhost — через локальный dev-server.js
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
      const q = new URLSearchParams({ url, headers: JSON.stringify(headers), timeout: opts.timeout });
      const r = await (await fetch('/api/fetch?' + q)).json();
      if (r.error) throw new Error(r.error);
      return r;
    }
    // 3) Прямой запрос (сработает, только если провайдер разрешает CORS)
    const res = await fetch(url, { cache: 'no-store', headers: opts.headers, signal: AbortSignal.timeout(opts.timeout * 1000) });
    const h = {}; res.headers.forEach((v, k) => (h[k] = v));
    return { status: res.status, headers: h, body: await res.text() };
  }

  async function fetchSub(url, opts) {
    const r = await request(url, opts);
    if (r.status < 200 || r.status >= 300) throw new Error('Сервер ответил ' + r.status);
    const servers = parseBody(r.body);
    if (!servers.length) throw new Error('В подписке нет серверов');
    const h = k => r.headers[k] || r.headers[k.toLowerCase()];
    let host = ''; try { host = new URL(url).hostname; } catch {}
    return {
      title: decodeHeader(h('profile-title')) || host || 'Подписка',
      info: parseUserinfo(h('subscription-userinfo')),
      interval: Number(h('profile-update-interval')) || 0,
      announce: decodeHeader(h('announce')),
      support: h('support-url') || '',
      servers,
    };
  }

  return { parseBody, parseLink, fetchSub, b64decode, hash };
})();
