package org.pekaya.helangx;

import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;

/* Penjaga: ingat jika aplikasi pernah tertutup sendiri, supaya bukaan seterusnya guna cara yang lebih selamat untuk telefon itu. */
final class Jaga {
  private Jaga() {}
  static SharedPreferences simpan(Context c) { return c.getSharedPreferences("jaga", Context.MODE_PRIVATE); }

  /* bilangan tertutup sendiri, termasuk yang berlaku pada versi aplikasi sebelum ini (Android 11 ke atas merekodkannya) */
  static int jatuh(Context c) {
    SharedPreferences s = simpan(c); int n = s.getInt("jatuh", 0); long lalu = s.getLong("semak", 0), baru = lalu; boolean ada = false;
    if (Build.VERSION.SDK_INT >= 30) try {
      ActivityManager m = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
      for (ApplicationExitInfo e : m.getHistoricalProcessExitReasons(null, 0, 16)) {
        if (e.getTimestamp() <= lalu) continue; baru = Math.max(baru, e.getTimestamp()); int r = e.getReason();
        boolean depan = e.getImportance() <= ActivityManager.RunningAppProcessInfo.IMPORTANCE_VISIBLE;
        if (r == ApplicationExitInfo.REASON_CRASH || r == ApplicationExitInfo.REASON_CRASH_NATIVE || r == ApplicationExitInfo.REASON_ANR || r == ApplicationExitInfo.REASON_INITIALIZATION_FAILURE || (depan && (r == ApplicationExitInfo.REASON_LOW_MEMORY || r == ApplicationExitInfo.REASON_SIGNALED || r == ApplicationExitInfo.REASON_EXCESSIVE_RESOURCE_USAGE))) ada = true;
      }
    } catch (Throwable e) { /* tiada rekod */ }
    if (s.getBoolean("hidup", false)) ada = true;
    if (ada) n++;
    s.edit().putInt("jatuh", n).putLong("semak", baru).putBoolean("hidup", false).commit(); return n;
  }
  static void hidup(Context c, boolean b) { simpan(c).edit().putBoolean("hidup", b).commit(); }

  /* benar = guna enjin pelayar telefon. Aplikasi lama yang sihat kekal pada tetingkap sendiri supaya galeri, tetapan dan API key di dalamnya tidak berpindah. */
  static boolean pelayar(Context c) {
    SharedPreferences s = simpan(c); int n = jatuh(c); String e = s.getString("enjin", "");
    if (e.isEmpty()) { boolean lama = false; try { PackageInfo p = c.getPackageManager().getPackageInfo(c.getPackageName(), 0); lama = p.lastUpdateTime - p.firstInstallTime > 2000; } catch (Exception x) { /* anggap baharu */ } e = lama && n == 0 ? "sendiri" : "pelayar"; }
    if (n > 0 && !s.getBoolean("tiadaPelayar", false)) e = "pelayar";
    s.edit().putString("enjin", e).commit(); return e.equals("pelayar");
  }
}
