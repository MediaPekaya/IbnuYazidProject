package org.pekaya.kalendarnota;

import android.app.DownloadManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * Simpan PDF dan fail lain terus ke dalam folder Download telefon (bukan subfolder), semak saiznya, kemudian beri notifikasi
 * yang boleh ditekan untuk membukanya. Ralat dilempar kepada pemanggil supaya laman tidak menulis "disimpan" jika ia gagal.
 */
final class SimpanFail {
  static final String SALURAN = "fail"; private static int nombor = 100;
  static final class Hasil { Uri uri; String nama, jenis; }

  static String namaBersih(String n) {
    n = (n == null ? "" : n).replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]+", " ").replaceAll("\\s+", " ").trim().replaceAll("^\\.+", "").trim(); return n.isEmpty() || n.startsWith("pdf") && n.length() == 3 ? "Nota.pdf" : n;
  }
  private static String bercap(String n) { int i = n.lastIndexOf('.'); String m = new java.text.SimpleDateFormat(" yyyy-MM-dd HHmmss", java.util.Locale.US).format(new java.util.Date()); return i > 0 ? n.substring(0, i) + m + n.substring(i) : n + m; }

  static Hasil simpan(Context c, File f, String nama, String jenis) throws Exception {
    Hasil h; if (Build.VERSION.SDK_INT < 29) h = lama(c, f, nama, jenis);
    else try { h = baharu(c, f, nama, jenis); } catch (Exception e) { /* nama ditolak atau terlalu banyak fail yang sama: cuba sekali lagi dengan tarikh dan masa */ android.util.Log.w("KalendarNota", e); h = baharu(c, f, bercap(nama), jenis); }
    try { maklum(c, h); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); } return h;
  }

  private static Hasil baharu(Context c, File f, String nama, String jenis) throws Exception {
    ContentResolver r = c.getContentResolver(); ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, nama); v.put(MediaStore.MediaColumns.MIME_TYPE, jenis); v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS); v.put(MediaStore.MediaColumns.IS_PENDING, 1);
    Uri u = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); if (u == null) throw new Exception("insert");
    try {
      try (OutputStream o = r.openOutputStream(u, "w"); InputStream i = new FileInputStream(f)) { salin(i, o); }
      try (AssetFileDescriptor d = r.openAssetFileDescriptor(u, "r")) { if (d.getLength() != f.length()) throw new Exception("saiz " + d.getLength() + "/" + f.length()); }
      ContentValues s = new ContentValues(); s.put(MediaStore.MediaColumns.IS_PENDING, 0); r.update(u, s, null, null);
    } catch (Exception e) { try { r.delete(u, null, null); } catch (Exception x) { /* biarkan */ } throw e; }
    Hasil h = new Hasil(); h.uri = u; h.nama = nama; h.jenis = jenis;
    try (Cursor q = r.query(u, new String[]{MediaStore.MediaColumns.DISPLAY_NAME}, null, null, null)) { if (q != null && q.moveToFirst() && q.getString(0) != null) h.nama = q.getString(0); }
    return h;
  }

  /** Android 8 dan 9: fail biasa dalam Download, didaftarkan supaya keluar dalam aplikasi Muat Turun. */
  private static Hasil lama(Context c, File f, String nama, String jenis) throws Exception {
    File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS); d.mkdirs(); File k = new File(d, nama); if (k.exists()) k = new File(d, bercap(nama));
    try (OutputStream o = new FileOutputStream(k); InputStream i = new FileInputStream(f)) { salin(i, o); } if (k.length() != f.length()) { k.delete(); throw new Exception("saiz"); }
    try { c.getSystemService(DownloadManager.class).addCompletedDownload(k.getName(), k.getName(), true, jenis, k.getPath(), k.length(), false); } catch (Exception e) { android.media.MediaScannerConnection.scanFile(c, new String[]{k.getPath()}, new String[]{jenis}, null); }
    Hasil h = new Hasil(); h.uri = FileProvider.getUriForFile(c, c.getPackageName() + ".kemas", k); h.nama = k.getName(); h.jenis = jenis; return h;
  }

  static Intent buka(Hasil h) { Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(h.uri, h.jenis).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK); i.setClipData(ClipData.newRawUri(h.nama, h.uri)); return i; }

  static void saluran(Context c) {
    NotificationChannel s = new NotificationChannel(SALURAN, Aplikasi.t(c, "Fail disimpan", "Saved files"), NotificationManager.IMPORTANCE_DEFAULT); s.setSound(null, null); c.getSystemService(NotificationManager.class).createNotificationChannel(s);
  }
  private static synchronized void maklum(Context c, Hasil h) {
    NotificationManager m = c.getSystemService(NotificationManager.class); if (!m.areNotificationsEnabled()) return; saluran(c); int n = ++nombor;
    PendingIntent b = PendingIntent.getActivity(c, n, Intent.createChooser(buka(h), h.nama).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    m.notify("fail", n, new Notification.Builder(c, SALURAN).setShowWhen(true).setSmallIcon(R.drawable.muat).setColor(0xFFD13A76).setContentTitle(h.nama).setContentText(Aplikasi.t(c, "Disimpan dalam Download. Tekan untuk buka.", "Saved in Download. Tap to open.")).setAutoCancel(true).setContentIntent(b).build());
  }
  static void salin(InputStream i, OutputStream o) throws Exception { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); }
}
