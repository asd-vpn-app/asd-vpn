# ASD VPN

Клиент для VPN-подписок на Android на ядре [Xray](https://github.com/XTLS/Xray-core).
Добавьте ссылку от своего провайдера, и серверы, срок действия и трафик подтянутся сами.

- Протоколы: VLESS (REALITY, xhttp, ws, gRPC, httpupgrade), VMess, Trojan, Shadowsocks, готовые JSON-конфигурации с балансировщиком
- Подписки: автообновление, срок и остаток трафика из заголовков, HWID для лимита устройств
- Маршрутизация: сайты своей страны напрямую, блокировка рекламы, приложения без VPN
- Языки: русский, English, فارسی, 中文
- Без рекламы, аналитики и регистрации

**Скачать:** [последний релиз](../../releases/latest) — берите `arm64`, если не уверены.

## Как устроено

| Папка | Что внутри |
| --- | --- |
| `www/` | Интерфейс: HTML/CSS/JS, работает и в браузере (режим прототипа) |
| `android/` | Android-обёртка: WebView, `VpnService`, ядро Xray (`libv2ray.aar`) |
| `docs/` | Сайт для GitHub Pages и политика конфиденциальности |

Интерфейс общается с Android через мост `AndroidBridge` (`www/js/native.js`).
Конфигурация Xray собирается в `www/js/xray.js`: TUN-вход читает дескриптор из `VpnService` напрямую.

## Разработка

Интерфейс в браузере: `node dev-server.js` и откройте http://localhost:5173.

Сборка APK (нужны JDK 17, Gradle 9 и Android SDK 35):

```powershell
.\release.ps1 -Version 1.2.0 -Notes "Что нового"
```

APK появятся в `dist/v1.2.0/`. Ключ подписи (`android/asdvpn-release.jks` и `android/keystore.properties`) в репозиторий не попадает: храните его копию отдельно.

## Лицензии

Ядро Xray — MPL-2.0, AndroidLibXrayLite — LGPL-3.0, geosite — MIT, geoip — CC BY-SA 4.0, AndroidX WebKit — Apache-2.0.
