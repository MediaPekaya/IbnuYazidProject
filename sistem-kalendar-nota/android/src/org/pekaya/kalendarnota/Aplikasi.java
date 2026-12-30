package org.pekaya.kalendarnota;

import android.app.ActivityManager;
import android.app.Application;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import java.io.PrintWriter;
import java.io.StringWriter;

/**
 * Pengesan ranap. Ranap Java disimpan bersama puncanya; ranap natif (cth pemacu grafik WebView) dikesan daripada rekod
 * Android pada pembukaan seterusnya. Setiap ranap natif menaikkan tahap: 0 biasa, 1 ringan, 2 ringan + tanpa GPU, 3 skrin pemulihan.
 */
public class Aplikasi extends Application {
  static final int VERSI = 8;
  static SharedPreferences rekod(Context c) { return c.getSharedPreferences("ranap", Context.MODE_PRIVATE); }
  /** Bahasa ikut pilihan akaun dalam laman (KNApp.bahasa); asalnya Inggeris. */
  static String t(Context c, String ms, String en) { return "ms".equals(rekod(c).getString("bahasa", "en")) ? ms : en; }
  static String peranti() { return Build.MANUFACTURER + " " + Build.MODEL + " · Android " + Build.VERSION.RELEASE + " (" + Build.VERSION.SDK_INT + ") · aplikasi v" + VERSI; }

  @Override public void onCreate() {
    super.onCreate(); final Thread.UncaughtExceptionHandler asal = Thread.getDefaultUncaughtExceptionHandler();
    Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
      try { StringWriter w = new StringWriter(); e.printStackTrace(new PrintWriter(w)); String s = w.toString(); catat(this, s.substring(0, Math.min(3500, s.length()))); } catch (Throwable x) { /* jangan halang pengendali asal */ }
      if (asal != null) asal.uncaughtException(t, e);
    });
    try { periksa(this); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); }
    try { Makluman.mula(this); Makluman.jadualSemak(this); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); }
  }

  static void catat(Context c, String sebab) {
    SharedPreferences.Editor e = rekod(c).edit().putString("sebab", sebab).putString("akhir", sebab);
    /* ranap dalam pop-up Google: guna laluan pelayar selepas ini */
    if (sebab.contains("androidx.credentials") || sebab.contains("com.google.android.gms") || sebab.contains("identity.googleid")) e.putBoolean("tanpaGoogle", true);
    e.commit();
  }

  /** Dipanggil sekali setiap kali proses bermula. */
  static void periksa(Context c) {
    SharedPreferences p = rekod(c); SharedPreferences.Editor e = p.edit(); int tahap = p.getInt("tahap", 0), lama = p.getInt("versi", 0); String punca = null;
    /* versi baharu: cuba semula cip grafik sekali (tanpa GPU, pen dan animasi tersangkut). Jika ranap lagi, tahap naik sendiri. */
    if (lama > 0 && lama < VERSI && tahap >= 2) tahap = 1;
    if (Build.VERSION.SDK_INT >= 30) {
      long lepas = p.getLong("dilihat", 0), kini = lepas;
      for (ApplicationExitInfo x : c.getSystemService(ActivityManager.class).getHistoricalProcessExitReasons(null, 0, 8)) {
        if (x.getTimestamp() <= lepas || !c.getPackageName().equals(x.getProcessName())) continue; kini = Math.max(kini, x.getTimestamp()); int r = x.getReason();
        if (punca == null && (r == ApplicationExitInfo.REASON_CRASH_NATIVE || r == ApplicationExitInfo.REASON_CRASH)) punca = (r == ApplicationExitInfo.REASON_CRASH ? "Ranap Java" : "Ranap natif (grafik/WebView)") + " · status " + x.getStatus() + " · " + x.getDescription() + " · memori " + x.getRss() / 1024 + " MB";
      }
      e.putLong("dilihat", kini);
    } else if (p.getBoolean("dihadapan", false)) punca = "Terhenti semasa aplikasi terbuka";
    e.putBoolean("dihadapan", false).putInt("versi", VERSI);
    /* ranap Java versi ini sudah ada punca penuh dan skrin sendiri */
    if (punca != null && p.getString("sebab", null) == null) { tahap = Math.min(3, tahap + 1); e.putString("akhir", punca); }
    e.putInt("tahap", tahap).commit();
  }
  static int tahap(Context c) { return rekod(c).getInt("tahap", 0); }
  static String diagnos(Context c) { String w = "?"; try { android.content.pm.PackageInfo i = android.webkit.WebView.getCurrentWebViewPackage(); if (i != null) w = i.packageName + " " + i.versionName; } catch (Throwable e) { /* tiada WebView */ } return peranti() + "\nWebView: " + w + t(c, "\nMod: ", "\nMode: ") + tahap(c) + t(c, "\nRanap terakhir: ", "\nLast crash: ") + rekod(c).getString("akhir", t(c, "tiada", "none")); }
}
