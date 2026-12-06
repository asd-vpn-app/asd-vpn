package com.asd.vpn;

import android.content.Context;
import android.content.res.AssetManager;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import libv2ray.Libv2ray;

/** Ядро Xray: подготовка geo-файлов и замер задержки. */
final class Core {
    private static boolean ready;
    private static final ExecutorService PING = Executors.newCachedThreadPool();

    static synchronized void init(Context ctx) {
        if (ready) return;
        File dir = new File(ctx.getFilesDir(), "xray");
        if (!dir.exists()) dir.mkdirs();
        copyAsset(ctx, "geoip.dat", dir);
        copyAsset(ctx, "geosite.dat", dir);
        Libv2ray.initCoreEnv(dir.getAbsolutePath(), "");
        ready = true;
    }

    // Копируем, если файла нет или он другого размера (обновление приложения)
    private static void copyAsset(Context ctx, String name, File dir) {
        File out = new File(dir, name);
        AssetManager am = ctx.getAssets();
        try (InputStream in = am.open(name)) {
            long size = in.available();
            if (out.exists() && out.length() == size && size > 0) return;
            File tmp = new File(dir, name + ".tmp");
            try (OutputStream os = new FileOutputStream(tmp)) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
            }
            tmp.renameTo(out);
        } catch (Exception ignored) {
        }
    }

    static String version() {
        try { return Libv2ray.checkVersionX(); } catch (Throwable t) { return ""; }
    }

    /** Реальная задержка через прокси, мс; -1 — ошибка или тайм-аут. */
    static long measure(Context ctx, String config, String url, long timeoutMs) {
        init(ctx);
        Future<Long> f = PING.submit(() -> Libv2ray.measureOutboundDelay(config, url));
        try {
            Long v = f.get(timeoutMs > 0 ? timeoutMs : 10000, TimeUnit.MILLISECONDS);
            return v == null ? -1 : v;
        } catch (Exception e) {
            f.cancel(true);
            return -1;
        }
    }

    private Core() {}
}
