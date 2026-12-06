'use strict';
// Тот же интерфейс AndroidBridge, что и на Android: интерфейс (www/js/native.js) работает без изменений.
// Асинхронные методы получают id и отвечают через window.__native.resolve (его вызывает main.js).
const { contextBridge, ipcRenderer } = require('electron');

const send = (fn, ...args) => ipcRenderer.send('call', fn, ...args);
const sync = (fn, ...args) => ipcRenderer.sendSync('sync', fn, ...args);

contextBridge.exposeInMainWorld('AndroidBridge', {
  // асинхронные (первый аргумент — id ответа)
  httpGet: (id, url, headers, timeout) => send('httpGet', id, url, headers, timeout),
  ping: (id, config, url, timeoutMs) => send('ping', id, config, url, timeoutMs),
  tcpPing: (id, host, port, timeoutMs) => send('tcpPing', id, host, port, timeoutMs),
  listApps: id => send('listApps', id),
  clipboardAsync: id => send('clipboardAsync', id),
  // команды
  vpnStart: (config, opts) => send('vpnStart', config, opts),
  vpnStop: () => send('vpnStop'),
  copy: text => send('copy', text),
  toast: () => {},
  openVpnSettings: () => {},
  openUrl: url => send('openUrl', url),
  installUpdate: (url, name) => send('installUpdate', url, name),
  setTheme: (bg, dark) => send('setTheme', bg, dark),
  exit: () => send('exit'),
  // синхронные
  vpnState: () => sync('vpnState'),
  clipboard: () => sync('clipboard'),
  deviceInfo: () => sync('deviceInfo'),
  coreLog: () => sync('coreLog'),
});
