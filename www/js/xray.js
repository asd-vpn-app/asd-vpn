'use strict';
/* =========================================================
   Сборка конфигурации Xray из ссылки на сервер или из JSON-конфига
   подписки. Входящее подключение — TUN (дескриптор передаёт Android).
   Поддерживаются: VLESS, VMess, Trojan, Shadowsocks (+ готовые JSON-конфиги).
   ========================================================= */
const Xray = (() => {
  const SUPPORTED = ['VLESS', 'VMess', 'Trojan', 'Shadowsocks'];

  function b64(s) { return Sub.b64decode(s); }
  const list = s => (s ? String(s).split(',').map(x => x.trim()).filter(Boolean) : undefined);

  // Транспорт и шифрование канала из параметров ссылки
  function stream(q, opts) {
    const net = (q.type || 'tcp').toLowerCase();
    const security = (q.security || 'none').toLowerCase();
    const s = { network: net === 'raw' ? 'tcp' : net, security };
    const host = q.host || undefined, path = q.path || undefined;
    if (s.network === 'tcp' && q.headerType === 'http') {
      s.tcpSettings = { header: { type: 'http', request: { path: list(path) || ['/'], headers: host ? { Host: list(host) } : {} } } };
    } else if (s.network === 'ws') {
      s.wsSettings = { path: path || '/', host };
    } else if (s.network === 'httpupgrade') {
      s.httpupgradeSettings = { path: path || '/', host };
    } else if (s.network === 'grpc') {
      s.grpcSettings = { serviceName: q.serviceName || q.path || '', multiMode: q.mode === 'multi', authority: q.authority || undefined };
    } else if (s.network === 'xhttp' || s.network === 'splithttp') {
      s.network = 'xhttp';
      s.xhttpSettings = { path: path || '/', host, mode: q.mode || 'auto' };
      if (q.extra) { try { s.xhttpSettings.extra = JSON.parse(q.extra); } catch { /* пропускаем */ } }
    } else if (s.network === 'kcp') {
      s.kcpSettings = { header: { type: q.headerType || 'none' }, seed: q.seed || undefined };
    }
    if (security === 'tls') {
      s.tlsSettings = { serverName: q.sni || q.host || undefined, fingerprint: q.fp || 'chrome', alpn: list(q.alpn), allowInsecure: !!opts.allowInsecure || q.allowInsecure === '1' || q.insecure === '1' };
    } else if (security === 'reality') {
      s.realitySettings = { serverName: q.sni || '', fingerprint: q.fp || 'chrome', publicKey: q.pbk || '', shortId: q.sid || '', spiderX: q.spx || '', mldsa65Verify: q.pqv || undefined };
    }
    return s;
  }

  function parseUrl(link) {
    const u = new URL(link.replace(/^[a-z0-9]+:/i, 'http:'));
    const q = {}; u.searchParams.forEach((v, k) => (q[k] = v));
    return { user: decodeURIComponent(u.username), pass: decodeURIComponent(u.password), host: u.hostname.replace(/^\[|\]$/g, ''), port: Number(u.port) || 443, q };
  }

  // Исходящее подключение (outbound) из ссылки
  function outboundFromLink(link, opts) {
    const scheme = link.split(':')[0].toLowerCase();
    if (scheme === 'vless') {
      const { user, host, port, q } = parseUrl(link);
      const ob = { tag: 'proxy', protocol: 'vless', settings: { vnext: [{ address: host, port, users: [{ id: user, encryption: q.encryption || 'none', flow: q.flow || undefined }] }] }, streamSettings: stream(q, opts) };
      return ob;
    }
    if (scheme === 'trojan') {
      const { user, host, port, q } = parseUrl(link);
      if (!q.security) q.security = 'tls';
      return { tag: 'proxy', protocol: 'trojan', settings: { servers: [{ address: host, port, password: user }] }, streamSettings: stream(q, opts) };
    }
    if (scheme === 'vmess') {
      const j = JSON.parse(b64(link.slice(8)));
      const q = { type: j.net || 'tcp', security: j.tls || 'none', host: j.host, path: j.path, sni: j.sni, fp: j.fp, alpn: j.alpn, headerType: j.type, serviceName: j.path, mode: j.mode };
      return { tag: 'proxy', protocol: 'vmess', settings: { vnext: [{ address: j.add, port: Number(j.port), users: [{ id: j.id, alterId: Number(j.aid) || 0, security: j.scy || 'auto' }] }] }, streamSettings: stream(q, opts) };
    }
    if (scheme === 'ss') {
      // ss://base64(method:password)@host:port#name  или  ss://base64(method:password@host:port)#name
      let body = link.slice(5).split('#')[0].split('?')[0];
      let method, password, host, port;
      if (body.includes('@')) {
        const at = body.lastIndexOf('@');
        let cred = decodeURIComponent(body.slice(0, at));
        if (!cred.includes(':')) cred = b64(cred);
        [method, ...password] = cred.split(':'); password = password.join(':');
        const hp = body.slice(at + 1); const i = hp.lastIndexOf(':');
        host = hp.slice(0, i).replace(/^\[|\]$/g, ''); port = Number(hp.slice(i + 1));
      } else {
        const dec = b64(body); const at = dec.lastIndexOf('@');
        [method, ...password] = dec.slice(0, at).split(':'); password = password.join(':');
        const hp = dec.slice(at + 1); const i = hp.lastIndexOf(':');
        host = hp.slice(0, i); port = Number(hp.slice(i + 1));
      }
      return { tag: 'proxy', protocol: 'shadowsocks', settings: { servers: [{ address: host, port, method, password }] }, streamSettings: { network: 'tcp' } };
    }
    throw new Error('UNSUPPORTED');
  }

  const REGION_RULES = {
    ru: { domain: ['geosite:category-ru', 'domain:ru', 'domain:su', 'domain:xn--p1ai'], ip: ['geoip:ru'] },
    by: { domain: ['domain:by'], ip: ['geoip:by'] },
    kz: { domain: ['domain:kz'], ip: ['geoip:kz'] },
    ua: { domain: ['domain:ua'], ip: ['geoip:ua'] },
    ir: { domain: ['geosite:category-ir', 'domain:ir'], ip: ['geoip:ir'] },
    cn: { domain: ['geosite:cn'], ip: ['geoip:cn'] },
  };
  // Регион для правила «сайты своей страны напрямую»
  function region(lang) {
    const r = ((navigator.language || '').split('-')[1] || '').toLowerCase();
    if (REGION_RULES[r]) return r;
    return { ru: 'ru', fa: 'ir', zh: 'cn' }[lang] || 'ru';
  }

  // Полная конфигурация. server: объект из подписки; st: настройки приложения
  function build(server, st, opts = {}) {
    let proxy, extraOutbounds = [], baseRouting = null, cfg = null;
    if (server.config) {
      // JSON-конфиг от провайдера: берём его исходящие подключения, правила,
      // балансировщики (автовыбор сервера) и модуль замера задержки
      cfg = JSON.parse(server.config);
      const obs = (cfg.outbounds || []).filter(o => o.protocol !== 'dns');
      proxy = obs[0]; proxy.tag = proxy.tag || 'proxy';
      extraOutbounds = obs.slice(1);
      baseRouting = cfg.routing;
    } else {
      proxy = outboundFromLink(server.link, { allowInsecure: opts.allowInsecure });
    }
    const flow = proxy.settings?.vnext?.[0]?.users?.[0]?.flow;
    if (st.mux && !flow && !server.config && proxy.streamSettings?.network !== 'xhttp') proxy.mux = { enabled: true, concurrency: 8 };
    const outbounds = [proxy, ...extraOutbounds];
    const has = tag => outbounds.some(o => o.tag === tag);
    if (!has('direct')) outbounds.push({ tag: 'direct', protocol: 'freedom', settings: { domainStrategy: st.ipType === 'ipv4' ? 'UseIPv4' : 'UseIP' } });
    if (!has('block')) outbounds.push({ tag: 'block', protocol: 'blackhole' });
    outbounds.push({ tag: 'dns-out', protocol: 'dns' });
    if (st.fragment && !server.config) {
      outbounds.push({ tag: 'fragment', protocol: 'freedom', settings: { fragment: { packets: 'tlshello', length: '100-200', interval: '10-20' } } });
      proxy.streamSettings = proxy.streamSettings || {};
      proxy.streamSettings.sockopt = Object.assign({}, proxy.streamSettings.sockopt, { dialerProxy: 'fragment' });
    }

    const rules = [
      { type: 'field', inboundTag: ['tun'], port: '53', outboundTag: 'dns-out' },
      { type: 'field', ip: ['geoip:private'], outboundTag: 'direct' },
    ];
    if (st.adblock) rules.push({ type: 'field', domain: ['geosite:category-ads-all'], outboundTag: 'block' });
    if (st.routing === 'bypass-ru') {
      const r = REGION_RULES[region(opts.lang)];
      rules.push({ type: 'field', domain: r.domain, outboundTag: 'direct' });
      rules.push({ type: 'field', ip: r.ip, outboundTag: 'direct' });
    }
    const balancers = baseRouting && Array.isArray(baseRouting.balancers) ? baseRouting.balancers : [];
    const hasBalancer = tag => balancers.some(b => b.tag === tag);
    if (baseRouting && Array.isArray(baseRouting.rules)) {
      // правила провайдера идут после наших; правила со ссылками на несуществующие теги пропускаем
      baseRouting.rules.forEach(rule => {
        if (rule.outboundTag && !has(rule.outboundTag)) return;
        if (rule.balancerTag && !hasBalancer(rule.balancerTag)) return;
        rules.push(rule);
      });
    }

    const inbounds = opts.forPing ? [] : [{
      tag: 'tun', protocol: 'tun', settings: { name: 'xray0', mtu: 1500 },
      sniffing: { enabled: true, destOverride: ['http', 'tls', 'quic'], routeOnly: true },
    }];
    if (!opts.forPing && st.lan) {
      inbounds.push({ tag: 'socks', protocol: 'socks', listen: '0.0.0.0', port: st.socksPort, settings: { udp: true, auth: 'noauth' } });
      inbounds.push({ tag: 'http', protocol: 'http', listen: '0.0.0.0', port: st.socksPort + 1 });
    }

    const routing = { domainStrategy: baseRouting?.domainStrategy || 'IPIfNonMatch', rules };
    if (balancers.length) routing.balancers = balancers;
    return JSON.stringify({
      log: { loglevel: 'warning' },
      dns: { servers: [st.dns, st.dns === '1.1.1.1' ? '8.8.8.8' : '1.1.1.1'], queryStrategy: st.ipType === 'ipv4' ? 'UseIPv4' : 'UseIP' },
      inbounds, outbounds, routing,
      observatory: cfg?.observatory,
      burstObservatory: cfg?.burstObservatory,
    }, (k, v) => (v === undefined ? undefined : v));
  }

  const supported = server => !!server.config || SUPPORTED.includes(server.proto);
  return { build, supported, outboundFromLink };
})();
