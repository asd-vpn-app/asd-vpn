'use strict';
/* =========================================================
   Мост к Android (window.AndroidBridge из MainActivity).
   В браузере Native === null и приложение работает в режиме прототипа.
   ========================================================= */
const Native = (() => {
  const B = window.AndroidBridge;
  if (!B) return null;
  let seq = 0;
  const pending = new Map();
  const listeners = {};
  window.__native = {
    resolve(id, ok, data) {
      const p = pending.get(String(id)); if (!p) return;
      pending.delete(String(id));
      ok ? p.res(data) : p.rej(new Error(data || 'error'));
    },
    emit(ev, data) { (listeners[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); },
  };
  const call = (fn, ...args) => new Promise((res, rej) => {
    const id = String(++seq); pending.set(id, { res, rej });
    try { B[fn](id, ...args); } catch (e) { pending.delete(id); rej(e); }
  });
  return {
    on: (ev, fn) => (listeners[ev] = listeners[ev] || []).push(fn),
    httpGet: (url, headers, timeout) => call('httpGet', url, JSON.stringify(headers || {}), Number(timeout) || 10),
    // Реальная задержка через сам прокси (мс, -1 при ошибке)
    ping: (config, timeoutMs) => call('ping', config, 'https://www.gstatic.com/generate_204', timeoutMs | 0),
    tcpPing: (host, port, timeoutMs) => call('tcpPing', host, port | 0, timeoutMs | 0),
    start: (config, opts) => B.vpnStart(config, JSON.stringify(opts || {})),
    stop: () => B.vpnStop(),
    state: () => B.vpnState(),
    apps: () => call('listApps'),
    // Android отвечает сразу, Windows — асинхронно; в обоих случаях можно await
    clipboard: () => (B.clipboardAsync ? call('clipboardAsync') : B.clipboard()),
    copy: text => B.copy(String(text)),
    openVpnSettings: () => B.openVpnSettings(),
    toast: text => B.toast(String(text)),
    info: () => { try { return JSON.parse(B.deviceInfo()); } catch { return {}; } },
    theme: (bg, dark) => B.setTheme(bg, !!dark),
    coreLog: () => { try { return B.coreLog(); } catch { return ''; } },
    installUpdate: (url, name) => B.installUpdate(url, name),
    openUrl: url => B.openUrl(url),
    exit: () => B.exit(),
  };
})();
if (Native) window.NativeHttp = { get: (url, headers, timeout) => Native.httpGet(url, headers, timeout) };
