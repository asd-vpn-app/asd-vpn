package com.asd.vpn;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.net.VpnService;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URL;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Экран приложения: интерфейс из assets/www в WebView + мост AndroidBridge. */
public class MainActivity extends Activity implements XrayVpnService.Listener {
    private static final int REQ_VPN = 1;
    private static final String START_URL = "https://appassets.androidplatform.net/assets/www/index.html";

    private WebView web;
    private FrameLayout root;
    private final ExecutorService io = Executors.newCachedThreadPool();
    private String pendingConfig, pendingOpts;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xFF0A0912);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0A0912);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        // Отступы под системные панели (Android 15 рисует приложение на весь экран)
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int top, bottom, left, right;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                top = i.top; bottom = i.bottom; left = i.left; right = i.right;
            } else {
                top = insets.getSystemWindowInsetTop(); bottom = insets.getSystemWindowInsetBottom();
                left = insets.getSystemWindowInsetLeft(); right = insets.getSystemWindowInsetRight();
            }
            v.setPadding(left, top, right, bottom);
            return insets;
        });

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.loadUrl(START_URL);

        XrayVpnService.listener = this;
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 2);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        XrayVpnService.listener = this;
        emit("resume", "null");
        if (pendingApk != null && (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls())) installApk(pendingApk);
    }

    @Override
    protected void onDestroy() {
        if (XrayVpnService.listener == this) XrayVpnService.listener = null;
        web.destroy();
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.__onBack && window.__onBack()", v -> {
            if (!"true".equals(v)) moveTaskToBack(true);
        });
    }

    /* ---------- Вызовы JS ---------- */
    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    private void emit(String ev, String json) {
        js("window.__native && window.__native.emit(" + JSONObject.quote(ev) + "," + json + ")");
    }

    private void resolve(String id, boolean ok, String json) {
        js("window.__native && window.__native.resolve(" + JSONObject.quote(id) + "," + ok + "," + json + ")");
    }

    private static String stateJson(String state, String error, long since) {
        try {
            JSONObject o = new JSONObject().put("state", state).put("since", since);
            if (error != null) o.put("error", error);
            return o.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    @Override
    public void onState(String state, String error, long since) {
        emit("vpn", stateJson(state, error, since));
    }

    @Override
    public void onTraffic(long down, long up) {
        emit("traffic", "{\"down\":" + down + ",\"up\":" + up + "}");
    }

    /* ---------- VPN ---------- */
    private void startVpn(String config, String opts) {
        Intent prep = VpnService.prepare(this);
        if (prep != null) {
            pendingConfig = config;
            pendingOpts = opts;
            try {
                startActivityForResult(prep, REQ_VPN);
            } catch (Exception e) {
                onState("off", "denied", 0);
            }
            return;
        }
        Intent i = new Intent(this, XrayVpnService.class)
                .setAction(XrayVpnService.ACTION_START)
                .putExtra(XrayVpnService.EXTRA_CONFIG, config)
                .putExtra(XrayVpnService.EXTRA_OPTS, opts);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(i);
        else startService(i);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_VPN) return;
        if (resultCode == RESULT_OK && pendingConfig != null) startVpn(pendingConfig, pendingOpts);
        else onState("off", "denied", 0);
        pendingConfig = pendingOpts = null;
    }

    /* ---------- Мост ---------- */
    private class Bridge {
        @JavascriptInterface
        public void vpnStart(String config, String opts) {
            runOnUiThread(() -> startVpn(config, opts));
        }

        @JavascriptInterface
        public void vpnStop() {
            XrayVpnService s = XrayVpnService.instance;
            if (s != null) io.execute(() -> s.stopVpn(null));
            else onState("off", null, 0);
        }

        @JavascriptInterface
        public String vpnState() {
            return stateJson(XrayVpnService.state, null, XrayVpnService.since);
        }

        @JavascriptInterface
        public void httpGet(String id, String url, String headersJson, int timeoutSec) {
            io.execute(() -> {
                HttpURLConnection c = null;
                try {
                    c = (HttpURLConnection) new URL(url).openConnection();
                    c.setInstanceFollowRedirects(true);
                    int ms = Math.max(3, timeoutSec) * 1000;
                    c.setConnectTimeout(ms);
                    c.setReadTimeout(ms);
                    JSONObject h = new JSONObject(headersJson);
                    for (Iterator<String> it = h.keys(); it.hasNext(); ) {
                        String k = it.next();
                        c.setRequestProperty(k, h.getString(k));
                    }
                    int code = c.getResponseCode();
                    InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                    String body = "";
                    if (in != null) {
                        ByteArrayOutputStream bo = new ByteArrayOutputStream();
                        byte[] buf = new byte[16384];
                        int n;
                        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                        in.close();
                        body = bo.toString("UTF-8");
                    }
                    JSONObject hdr = new JSONObject();
                    for (Map.Entry<String, List<String>> e : c.getHeaderFields().entrySet()) {
                        if (e.getKey() != null && !e.getValue().isEmpty()) hdr.put(e.getKey().toLowerCase(), e.getValue().get(0));
                    }
                    JSONObject r = new JSONObject().put("status", code).put("headers", hdr).put("body", body);
                    resolve(id, true, r.toString());
                } catch (Exception e) {
                    resolve(id, false, JSONObject.quote(String.valueOf(e.getMessage())));
                } finally {
                    if (c != null) c.disconnect();
                }
            });
        }

        @JavascriptInterface
        public void ping(String id, String config, String url, int timeoutMs) {
            io.execute(() -> resolve(id, true, String.valueOf(Core.measure(MainActivity.this, config, url, timeoutMs))));
        }

        @JavascriptInterface
        public void tcpPing(String id, String host, int port, int timeoutMs) {
            io.execute(() -> {
                long r;
                try (Socket sock = new Socket()) {
                    InetSocketAddress addr = new InetSocketAddress(host, port); // DNS вне замера
                    long t0 = System.nanoTime();
                    sock.connect(addr, timeoutMs > 0 ? timeoutMs : 5000);
                    r = Math.max(1, (System.nanoTime() - t0) / 1_000_000);
                } catch (Exception e) {
                    r = -1;
                }
                resolve(id, true, String.valueOf(r));
            });
        }

        @JavascriptInterface
        public void listApps(String id) {
            io.execute(() -> {
                try {
                    PackageManager pm = getPackageManager();
                    JSONArray arr = new JSONArray();
                    // Приложения с ярлыком в лаунчере (без разрешения QUERY_ALL_PACKAGES)
                    Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                    java.util.Set<String> seen = new java.util.HashSet<>();
                    for (android.content.pm.ResolveInfo ri : pm.queryIntentActivities(launcher, 0)) {
                        String pkg = ri.activityInfo.packageName;
                        if (pkg.equals(getPackageName()) || !seen.add(pkg)) continue;
                        PackageInfo p;
                        try { p = pm.getPackageInfo(pkg, PackageManager.GET_PERMISSIONS); } catch (Exception e) { continue; }
                        boolean net = false;
                        if (p.requestedPermissions != null)
                            for (String perm : p.requestedPermissions) if (Manifest.permission.INTERNET.equals(perm)) { net = true; break; }
                        if (!net) continue;
                        ApplicationInfo ai = p.applicationInfo;
                        if (ai == null) continue;
                        JSONObject o = new JSONObject()
                                .put("pkg", p.packageName)
                                .put("name", String.valueOf(ai.loadLabel(pm)))
                                .put("icon", icon(ai.loadIcon(pm)));
                        arr.put(o);
                    }
                    resolve(id, true, arr.toString());
                } catch (Exception e) {
                    resolve(id, false, JSONObject.quote(String.valueOf(e.getMessage())));
                }
            });
        }

        @JavascriptInterface
        public String clipboard() {
            try {
                ClipboardManager cm = getSystemService(ClipboardManager.class);
                ClipData d = cm.getPrimaryClip();
                if (d == null || d.getItemCount() == 0) return "";
                CharSequence t = d.getItemAt(0).coerceToText(MainActivity.this);
                return t == null ? "" : t.toString();
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void copy(String text) {
            getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("ASD VPN", text));
        }

        @JavascriptInterface
        public void toast(String text) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, text, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public void openVpnSettings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_VPN_SETTINGS)); }
                catch (Exception e) { startActivity(new Intent(Settings.ACTION_WIRELESS_SETTINGS)); }
            });
        }

        @JavascriptInterface
        public String deviceInfo() {
            try {
                return new JSONObject()
                        .put("model", Build.MANUFACTURER + " " + Build.MODEL)
                        .put("release", Build.VERSION.RELEASE)
                        .put("sdk", Build.VERSION.SDK_INT)
                        .put("core", Core.version())
                        .put("abi", Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "")
                        .put("appVersion", appVersion())
                        .toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        // Цвет фона и значков системных панелей под тему интерфейса
        @JavascriptInterface
        public void setTheme(String bg, boolean dark) {
            runOnUiThread(() -> {
                int color;
                try { color = Color.parseColor(bg); } catch (Exception e) { color = 0xFF0A0912; }
                root.setBackgroundColor(color);
                web.setBackgroundColor(color);
                getWindow().setStatusBarColor(color);
                getWindow().setNavigationBarColor(color);
                if (Build.VERSION.SDK_INT >= 30) {
                    WindowInsetsController wic = getWindow().getInsetsController();
                    if (wic != null) {
                        int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                        wic.setSystemBarsAppearance(dark ? 0 : mask, mask);
                    }
                } else {
                    View d = getWindow().getDecorView();
                    int f = d.getSystemUiVisibility();
                    f = dark ? (f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) : (f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
                    d.setSystemUiVisibility(f);
                }
            });
        }

        // Скачать APK обновления и открыть установщик
        @JavascriptInterface
        public void installUpdate(String url, String fileName) {
            io.execute(() -> downloadUpdate(url, fileName));
        }

        @JavascriptInterface
        public void openUrl(String url) {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public String coreLog() {
            return XrayVpnService.readLogs(MainActivity.this, 24 * 1024);
        }

        @JavascriptInterface
        public void exit() {
            runOnUiThread(MainActivity.this::finish);
        }
    }

    /* ---------- Обновление приложения ---------- */
    private Uri pendingApk;

    private String appVersion() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
    }

    private void updateEvent(String state, int percent, String error) {
        try {
            JSONObject o = new JSONObject().put("state", state).put("p", percent);
            if (error != null) o.put("error", error);
            emit("update", o.toString());
        } catch (Exception ignored) {}
    }

    private void downloadUpdate(String url, String fileName) {
        try {
            android.app.DownloadManager dm = getSystemService(android.app.DownloadManager.class);
            java.io.File dir = getExternalFilesDir(android.os.Environment.DIRECTORY_DOWNLOADS);
            if (dir != null) {
                java.io.File[] old = dir.listFiles();
                if (old != null) for (java.io.File f : old) if (f.getName().endsWith(".apk")) f.delete();
            }
            android.app.DownloadManager.Request req = new android.app.DownloadManager.Request(Uri.parse(url))
                    .setTitle("ASD VPN")
                    .setDescription(fileName)
                    .setMimeType("application/vnd.android.package-archive")
                    .setNotificationVisibility(android.app.DownloadManager.Request.VISIBILITY_VISIBLE)
                    .setDestinationInExternalFilesDir(this, android.os.Environment.DIRECTORY_DOWNLOADS, fileName);
            long id = dm.enqueue(req);
            updateEvent("progress", 0, null);
            while (true) {
                Thread.sleep(400);
                try (android.database.Cursor c = dm.query(new android.app.DownloadManager.Query().setFilterById(id))) {
                    if (c == null || !c.moveToFirst()) { updateEvent("error", 0, "cancelled"); return; }
                    int status = c.getInt(c.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_STATUS));
                    long done = c.getLong(c.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                    long total = c.getLong(c.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                    if (status == android.app.DownloadManager.STATUS_SUCCESSFUL) break;
                    if (status == android.app.DownloadManager.STATUS_FAILED) {
                        updateEvent("error", 0, "download failed (" + c.getInt(c.getColumnIndexOrThrow(android.app.DownloadManager.COLUMN_REASON)) + ")");
                        return;
                    }
                    if (total > 0) updateEvent("progress", (int) (done * 100 / total), null);
                }
            }
            Uri apk = dm.getUriForDownloadedFile(id);
            updateEvent("done", 100, null);
            runOnUiThread(() -> installApk(apk));
        } catch (Exception e) {
            updateEvent("error", 0, String.valueOf(e.getMessage()));
        }
    }

    private void installApk(Uri apk) {
        if (apk == null) return;
        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            // Сначала пользователь разрешает установку из этого приложения, затем вернёмся в onResume
            pendingApk = apk;
            try {
                startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
            } catch (Exception e) {
                updateEvent("error", 0, "install not allowed");
            }
            return;
        }
        pendingApk = null;
        Intent i = new Intent(Intent.ACTION_VIEW)
                .setDataAndType(apk, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try { startActivity(i); } catch (Exception e) { updateEvent("error", 0, String.valueOf(e.getMessage())); }
    }

    private static String icon(Drawable d) {
        try {
            int size = 72;
            Bitmap b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
            Canvas c = new Canvas(b);
            d.setBounds(0, 0, size, size);
            d.draw(c);
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.PNG, 100, bo);
            b.recycle();
            return Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }
}
