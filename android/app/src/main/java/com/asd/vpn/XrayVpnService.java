package com.asd.vpn;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.net.TrafficStats;
import android.net.VpnService;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

import libv2ray.CoreCallbackHandler;
import libv2ray.CoreController;
import libv2ray.Libv2ray;

/** VPN-сервис: TUN-интерфейс Android + ядро Xray (TUN-вход Xray читает дескриптор напрямую). */
public class XrayVpnService extends VpnService implements CoreCallbackHandler {
    static final String ACTION_START = "com.asd.vpn.START";
    static final String ACTION_STOP = "com.asd.vpn.STOP";
    static final String EXTRA_CONFIG = "config";
    static final String EXTRA_OPTS = "opts";
    private static final String CHANNEL = "vpn";
    private static final int NOTIF_ID = 1;

    interface Listener {
        void onState(String state, String error, long since);
        void onTraffic(long down, long up);
    }

    static volatile String state = "off";
    static volatile long since = 0;
    static volatile Listener listener;
    static volatile XrayVpnService instance;

    private CoreController core;
    private ParcelFileDescriptor tun;
    private final Handler main = new Handler(Looper.getMainLooper());
    private String serverName = "";
    private long lastRx, lastTx;
    private int tick;

    private static boolean ru() { return "ru".equals(Locale.getDefault().getLanguage()); }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_STOP.equals(action)) {
            stopVpn(null);
            return START_NOT_STICKY;
        }
        String config = intent != null ? intent.getStringExtra(EXTRA_CONFIG) : null;
        String opts = intent != null ? intent.getStringExtra(EXTRA_OPTS) : null;
        if (config == null) {
            // Запуск системой («Постоянная VPN») — берём последнюю конфигурацию
            config = read("last_config.json");
            opts = read("last_opts.json");
        } else {
            write("last_config.json", config);
            write("last_opts.json", opts == null ? "{}" : opts);
        }
        if (config == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        final String cfg = config, op = opts == null ? "{}" : opts;
        try { serverName = new JSONObject(op).optString("name", ""); } catch (Exception ignored) {}
        startFg(notification(ru() ? "Подключение…" : "Connecting…"));
        if (core != null) stopCore();
        setState("connecting", null);
        new Thread(() -> startVpn(cfg, op), "xray-start").start();
        return START_NOT_STICKY;
    }

    private synchronized void startVpn(String config, String optsJson) {
        try {
            JSONObject opts = new JSONObject(optsJson);
            Core.init(this);
            Builder b = new Builder()
                    .setSession(serverName.isEmpty() ? "ASD VPN" : serverName)
                    .setMtu(1500)
                    .addAddress("172.19.0.1", 30)
                    .addRoute("0.0.0.0", 0)
                    .addDnsServer(opts.optString("dns", "1.1.1.1"));
            if (opts.optBoolean("ipv6", true)) {
                b.addAddress("fdfe:dcba:9876::1", 126);
                b.addRoute("::", 0);
            }
            // Само приложение (и ядро внутри него) ходит мимо туннеля, иначе будет петля
            b.addDisallowedApplication(getPackageName());
            JSONArray ex = opts.optJSONArray("exclude");
            if (ex != null) for (int i = 0; i < ex.length(); i++) {
                try { b.addDisallowedApplication(ex.getString(i)); } catch (PackageManager.NameNotFoundException ignored) {}
            }
            if (Build.VERSION.SDK_INT >= 29) b.setMetered(false);
            b.setConfigureIntent(PendingIntent.getActivity(this, 0,
                    new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));

            tun = b.establish();
            if (tun == null) throw new IllegalStateException(ru() ? "нет разрешения на VPN" : "VPN permission missing");

            core = Libv2ray.newCoreController(this);
            core.startLoop(withLogs(config), tun.getFd());

            since = System.currentTimeMillis();
            lastRx = TrafficStats.getUidRxBytes(android.os.Process.myUid());
            lastTx = TrafficStats.getUidTxBytes(android.os.Process.myUid());
            setState("on", null);
            updateNotif(0, 0);
            main.post(trafficTick);
        } catch (Throwable e) {
            String msg = e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage();
            stopVpn(msg);
        }
    }

    private final Runnable trafficTick = new Runnable() {
        @Override
        public void run() {
            if (!"on".equals(state)) return;
            int uid = android.os.Process.myUid();
            long rx = TrafficStats.getUidRxBytes(uid), tx = TrafficStats.getUidTxBytes(uid);
            long down = Math.max(0, rx - lastRx), up = Math.max(0, tx - lastTx);
            lastRx = rx;
            lastTx = tx;
            Listener l = listener;
            if (l != null) l.onTraffic(down, up);
            if (++tick % 2 == 0) updateNotif(down, up);
            main.postDelayed(this, 1000);
        }
    };

    private void stopCore() {
        main.removeCallbacks(trafficTick);
        try { if (core != null) core.stopLoop(); } catch (Throwable ignored) {}
        core = null;
        try { if (tun != null) tun.close(); } catch (Exception ignored) {}
        tun = null;
    }

    synchronized void stopVpn(String error) {
        stopCore();
        since = 0;
        setState("off", error);
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    private void setState(String s, String error) {
        state = s;
        Listener l = listener;
        if (l != null) l.onState(s, error, since);
    }

    @Override
    public void onRevoke() {
        stopVpn(null);
    }

    @Override
    public void onDestroy() {
        if (core != null) stopVpn(null);
        instance = null;
        super.onDestroy();
    }

    /* ---------- Уведомление ---------- */
    private void startFg(Notification n) {
        if (Build.VERSION.SDK_INT >= 34) startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(NOTIF_ID, n);
    }

    private Notification notification(String text) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "VPN", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent stop = PendingIntent.getService(this, 1,
                new Intent(this, XrayVpnService.class).setAction(ACTION_STOP), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(serverName.isEmpty() ? "ASD VPN" : "ASD VPN · " + serverName)
                .setContentText(text)
                .setContentIntent(open)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setColor(0xFF8B5CF6)
                .addAction(new Notification.Action.Builder(null, ru() ? "Отключить" : "Disconnect", stop).build())
                .build();
    }

    private void updateNotif(long down, long up) {
        String text = (ru() ? "Подключено" : "Connected") + "  ↓ " + speed(down) + "  ↑ " + speed(up);
        getSystemService(NotificationManager.class).notify(NOTIF_ID, notification(text));
    }

    private static String speed(long bps) {
        double mbit = bps * 8 / 1e6;
        if (mbit >= 1) return String.format(Locale.US, "%.1f Mbit/s", mbit);
        return String.format(Locale.US, "%.0f kbit/s", bps * 8 / 1e3);
    }

    /* ---------- Журнал ядра: ошибки и все соединения пишутся в файлы ---------- */
    static File logFile(android.content.Context ctx, String name) {
        File dir = new File(ctx.getFilesDir(), "logs");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, name);
    }

    private String withLogs(String config) {
        try {
            File err = logFile(this, "error.log"), acc = logFile(this, "access.log");
            err.delete();
            acc.delete();
            JSONObject c = new JSONObject(config);
            JSONObject log = c.optJSONObject("log");
            if (log == null) log = new JSONObject();
            log.put("loglevel", "warning");
            log.put("error", err.getAbsolutePath());
            log.put("access", acc.getAbsolutePath());
            log.put("dnsLog", true);
            c.put("log", log);
            return c.toString();
        } catch (Exception e) {
            return config;
        }
    }

    /** Хвост журнала ядра (последние ~maxBytes каждого файла). */
    static String readLogs(android.content.Context ctx, int maxBytes) {
        StringBuilder sb = new StringBuilder();
        for (String name : new String[]{"error.log", "access.log"}) {
            File f = logFile(ctx, name);
            sb.append("===== ").append(name).append(" =====\n");
            if (!f.exists()) { sb.append("(пусто)\n"); continue; }
            try (java.io.RandomAccessFile r = new java.io.RandomAccessFile(f, "r")) {
                long len = r.length(), from = Math.max(0, len - maxBytes);
                byte[] b = new byte[(int) (len - from)];
                r.seek(from);
                r.readFully(b);
                sb.append(new String(b, StandardCharsets.UTF_8)).append('\n');
            } catch (Exception e) {
                sb.append(e.getMessage()).append('\n');
            }
        }
        return sb.toString();
    }

    /* ---------- Файлы ---------- */
    private String read(String name) {
        File f = new File(getFilesDir(), name);
        if (!f.exists()) return null;
        try (FileInputStream in = new FileInputStream(f)) {
            byte[] b = new byte[(int) f.length()];
            int off = 0, n;
            while (off < b.length && (n = in.read(b, off, b.length - off)) > 0) off += n;
            return new String(b, StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        }
    }

    private void write(String name, String data) {
        try (FileOutputStream os = new FileOutputStream(new File(getFilesDir(), name))) {
            os.write(data.getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) {}
    }

    /* ---------- Колбэки ядра ---------- */
    @Override
    public long onEmitStatus(long code, String msg) { return 0; }

    @Override
    public long shutdown() { return 0; }

    @Override
    public long startup() { return 0; }
}
