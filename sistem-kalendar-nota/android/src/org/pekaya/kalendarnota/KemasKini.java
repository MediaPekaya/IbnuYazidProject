package org.pekaya.kalendarnota;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.FileProvider;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.function.IntConsumer;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Aplikasi mengemas kini dirinya sendiri: muat turun dalam aplikasi, sahkan SHA-256, kemudian pasang terus di atas versi lama
 * (nota dan log masuk kekal). Fail hanya diterima daripada alamat kita, untuk pakej ini sahaja; Android pula menolak tandatangan lain.
 */
final class KemasKini {
  static final String INFO = "https://" + UtamaActivity.HOS + "/apk.json", TINDAKAN = "org.pekaya.kalendarnota.KEMAS";
  private static final String[] SUMBER = {"https://mediapekaya.github.io/IbnuYazidProject/", "https://raw.githubusercontent.com/MediaPekaya/IbnuYazidProject/main/"};
  static final class Info { int versi; String nama, sha; long saiz; final ArrayList<String> url = new ArrayList<>(); }
  static SharedPreferences simpanan(Context c) { return c.getSharedPreferences("kemas", Context.MODE_PRIVATE); }

  private static HttpURLConnection sambung(String u) throws Exception { HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection(); h.setConnectTimeout(15000); h.setReadTimeout(20000); h.setUseCaches(false); h.setInstanceFollowRedirects(false); return h; }
  /** Versi yang lebih baharu, atau null jika aplikasi ini sudah terkini. */
  static Info semak() throws Exception {
    HttpURLConnection h = sambung(INFO + "?" + System.currentTimeMillis());
    try {
      if (h.getResponseCode() != 200) throw new Exception("info " + h.getResponseCode()); ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[2048]; int n; try (InputStream i = h.getInputStream()) { while ((n = i.read(b)) > 0 && o.size() < 8000) o.write(b, 0, n); }
      return baca(o.toString("UTF-8"), Aplikasi.VERSI);
    } finally { h.disconnect(); }
  }
  /** Baca dan tapis maklumat versi; apa-apa yang ganjil ditolak. */
  static Info baca(String json, int kini) throws Exception {
    JSONObject j = new JSONObject(json); Info i = new Info(); i.versi = j.getInt("versi"); if (i.versi <= kini) return null;
    i.nama = j.optString("nama", "").replaceAll("[^0-9.]", ""); i.sha = j.getString("sha256"); i.saiz = j.getLong("saiz"); if (!i.sha.matches("[0-9a-f]{64}") || i.saiz < 1000 || i.saiz > 80_000_000L) throw new Exception("info tidak sah");
    JSONArray L = j.getJSONArray("url"); for (int k = 0; k < L.length(); k++) for (String s : SUMBER) if (L.getString(k).startsWith(s) && !L.getString(k).contains("..")) i.url.add(L.getString(k));
    if (i.url.isEmpty()) throw new Exception("tiada alamat"); return i;
  }
  private static String heks(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x)); return s.toString(); }
  private static String cap(File f) throws Exception { MessageDigest d = MessageDigest.getInstance("SHA-256"); byte[] b = new byte[65536]; int n; try (InputStream i = new FileInputStream(f)) { while ((n = i.read(b)) > 0) d.update(b, 0, n); } return heks(d.digest()); }
  static File bekas(Context c) { File d = new File(c.getCacheDir(), "kemas"); d.mkdirs(); return d; }
  static void bersih(Context c) { File[] L = bekas(c).listFiles(); if (L != null) for (File f : L) f.delete(); }

  /** Muat turun dan sahkan. Alamat pertama yang memberi fail yang betul digunakan. */
  static File ambil(Context c, Info v, IntConsumer peratus) throws Exception {
    File f = new File(bekas(c), "KalendarNota-" + v.versi + ".apk"); if (f.exists() && f.length() == v.saiz && cap(f).equals(v.sha)) { peratus.accept(100); return f; }
    bersih(c); Exception akhir = new Exception("tiada alamat");
    for (String u : v.url) {
      File t = new File(bekas(c), "muat.tmp"); HttpURLConnection h = null;
      try {
        h = sambung(u + "?v=" + v.versi); if (h.getResponseCode() != 200) throw new Exception("muat turun " + h.getResponseCode()); MessageDigest d = MessageDigest.getInstance("SHA-256"); byte[] b = new byte[32768]; long jum = 0; int n, lama = -1;
        try (InputStream i = h.getInputStream(); OutputStream o = new FileOutputStream(t)) { while ((n = i.read(b)) > 0) { jum += n; if (jum > v.saiz) throw new Exception("fail lain"); d.update(b, 0, n); o.write(b, 0, n); int p = (int) (jum * 100 / v.saiz); if (p != lama) peratus.accept(lama = p); } }
        if (jum != v.saiz || !heks(d.digest()).equals(v.sha)) throw new Exception("fail belum sepadan");
        PackageInfo p = c.getPackageManager().getPackageArchiveInfo(t.getPath(), 0); if (p == null || !c.getPackageName().equals(p.packageName)) throw new Exception("pakej lain");
        if (!t.renameTo(f)) throw new Exception("simpan"); return f;
      } catch (Exception e) { android.util.Log.w("KalendarNota", "kemas " + u, e); akhir = e; t.delete(); } finally { if (h != null) h.disconnect(); }
    }
    throw akhir;
  }
  /** Skrin pemasang Android: "Kemas kini aplikasi ini?" kemudian "Buka". */
  static void bukaPemasang(Context c, File f) {
    Uri u = FileProvider.getUriForFile(c, c.getPackageName() + ".kemas", f);
    c.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
  }

  /* ---------- sendiri di latar belakang (aplikasi tidak sedang digunakan) ---------- */
  /** Android 12 ke atas dan sumber sudah dibenarkan: pasang sendiri tanpa soalan. Selain itu: satu notifikasi untuk setiap versi. */
  static synchronized void latar(Context c) throws Exception {
    if (UtamaActivity.dihadapan) return; Info v = semak(); if (v == null) return; SharedPreferences p = simpanan(c);
    if (Build.VERSION.SDK_INT >= 31 && c.getPackageManager().canRequestPackageInstalls() && p.getInt("cuba", 0) != v.versi) { p.edit().putInt("cuba", v.versi).commit(); File f = ambil(c, v, x -> { }); if (!UtamaActivity.dihadapan) { sesi(c, f); return; } }
    maklum(c, v.versi);
  }
  private static void sesi(Context c, File f) throws Exception {
    PackageInstaller pi = c.getPackageManager().getPackageInstaller(); for (PackageInstaller.SessionInfo s : pi.getMySessions()) try { pi.abandonSession(s.getSessionId()); } catch (RuntimeException e) { /* sudah tamat */ }
    PackageInstaller.SessionParams q = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); q.setAppPackageName(c.getPackageName()); q.setSize(f.length()); if (Build.VERSION.SDK_INT >= 31) q.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
    int id = pi.createSession(q);
    try (PackageInstaller.Session s = pi.openSession(id)) {
      try (InputStream i = new FileInputStream(f); OutputStream o = s.openWrite("apk", 0, f.length())) { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); s.fsync(o); }
      s.commit(PendingIntent.getBroadcast(c, 51, new Intent(c, KemasReceiver.class), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
    }
  }
  static void maklum(Context c, int versi) {
    SharedPreferences p = simpanan(c); NotificationManager nm = c.getSystemService(NotificationManager.class); if (p.getInt("maklum", 0) == versi || !nm.areNotificationsEnabled()) return; Makluman.saluran(c);
    PendingIntent b = PendingIntent.getActivity(c, 52, new Intent(c, UtamaActivity.class).setAction(TINDAKAN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); String isi = Aplikasi.t(c, "Tekan untuk memasang. Nota dan log masuk anda kekal.", "Tap to install. Your notes and sign-in stay as they are.");
    nm.notify("kemas", 1, new Notification.Builder(c, Makluman.SALURAN).setShowWhen(true).setSmallIcon(R.drawable.loceng).setColor(0xFFD13A76).setContentTitle(Aplikasi.t(c, "Versi baharu aplikasi sedia", "A new app version is ready")).setContentText(isi).setStyle(new Notification.BigTextStyle().bigText(isi)).setAutoCancel(true).setContentIntent(b).build()); p.edit().putInt("maklum", versi).commit();
  }
}
