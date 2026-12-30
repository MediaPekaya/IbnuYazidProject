package org.pekaya.kalendarnota;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.function.Consumer;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Makluman kemas kini di bar notifikasi walaupun aplikasi ditutup. Dua laluan: push Firebase (telefon dengan perkhidmatan
 * Google) dan semakan setiap jam (Huawei/Honor tanpa perkhidmatan Google). Setiap kemas kini ada nombor, jadi keluar sekali sahaja.
 */
final class Makluman {
  static final String SALURAN = "kemas_kini", SENARAI = "https://" + UtamaActivity.HOS + "/kemas-kini.json";
  static final String NOTIS = "org.pekaya.kalendarnota.NOTIS";
  private static final int KERJA = 41;
  static SharedPreferences simpanan(Context c) { return c.getSharedPreferences("makluman", Context.MODE_PRIVATE); }

  /** Konfigurasi awam projek Firebase (bukan rahsia), sama seperti google-services.json. */
  static void mula(Context c) {
    if (FirebaseApp.getApps(c).isEmpty()) FirebaseApp.initializeApp(c, new FirebaseOptions.Builder().setProjectId("kalendar-nota-bayu").setApplicationId("1:635813719046:android:5e9623641eafd9206fa787").setApiKey("AIzaSyBevbjca3VTt3kDf95HVSMG5pgUw9nMfPE").setGcmSenderId("635813719046").build());
  }
  static void saluran(Context c) {
    NotificationChannel s = new NotificationChannel(SALURAN, Aplikasi.t(c, "Makluman kemas kini", "Update notices"), NotificationManager.IMPORTANCE_HIGH); s.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); s.enableVibration(true);
    c.getSystemService(NotificationManager.class).createNotificationChannel(s);
  }
  /** Semakan setiap jam; kekal selepas telefon dimulakan semula. */
  static void jadualSemak(Context c) {
    JobScheduler js = c.getSystemService(JobScheduler.class); if (js.getPendingJob(KERJA) != null) return;
    js.schedule(new JobInfo.Builder(KERJA, new ComponentName(c, SemakJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(3600000L, 1200000L).setPersisted(true).build());
  }
  /** Selepas push: semak versi baharu aplikasi dalam beberapa saat, tidak perlu menunggu semakan setiap jam. */
  static void semakSegera(Context c) { c.getSystemService(JobScheduler.class).schedule(new JobInfo.Builder(KERJA + 1, new ComponentName(c, SemakJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setMinimumLatency(5000L).setOverrideDeadline(300000L).build()); }
  /** Alamat push peranti; kosong jika telefon tiada perkhidmatan Google. */
  static void tolak(Context c, Consumer<String> balas) {
    try { mula(c); FirebaseMessaging.getInstance().getToken().addOnCompleteListener(t -> balas.accept(t.isSuccessful() && t.getResult() != null ? t.getResult() : "")); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); balas.accept(""); }
  }
  /** Pengguna sudah melihat kemas kini ini dalam aplikasi. */
  static synchronized void dilihat(Context c, int id) { SharedPreferences p = simpanan(c); if (id > p.getInt("id", 0)) p.edit().putInt("id", id).commit(); }

  static synchronized void papar(Context c, int id, String tajuk, String isi) { papar(c, id, tajuk, isi, ""); }
  /** Makluman kemas kini, atau kod promo (kod tidak kosong) dengan butang "Salin kod" terus dalam notifikasi. */
  static synchronized void papar(Context c, int id, String tajuk, String isi, String kodMentah) {
    String kod = kodMentah == null ? "" : kodMentah.replaceAll("[^A-Z0-9-]", ""); boolean promo = !kod.isEmpty();
    SharedPreferences p = simpanan(c); if (id <= 0 || id <= p.getInt("id", 0) || tajuk == null || tajuk.isEmpty()) return;
    NotificationManager nm = c.getSystemService(NotificationManager.class); if (!nm.areNotificationsEnabled()) return;
    saluran(c); PendingIntent b = PendingIntent.getActivity(c, promo ? 42 : 41, new Intent(c, UtamaActivity.class).setAction(promo ? NOTIS : "org.pekaya.kalendarnota.BAHARU").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    Notification.Builder n = new Notification.Builder(c, SALURAN).setShowWhen(true).setSmallIcon(R.drawable.loceng).setColor(0xFFD13A76).setContentTitle(tajuk).setContentText(isi).setStyle(new Notification.BigTextStyle().bigText(isi)).setVisibility(Notification.VISIBILITY_PUBLIC).setAutoCancel(true).setContentIntent(b);
    if (promo) n.addAction(new Notification.Action.Builder(null, Aplikasi.t(c, "Salin kod", "Copy code"), PendingIntent.getBroadcast(c, 43, new Intent(c, SalinReceiver.class).putExtra("kod", kod), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT)).build());
    nm.notify(promo ? "promo" : "kk", 1, n.build());
    p.edit().putInt("id", id).commit();
  }
  /** Ambil senarai kemas kini dari laman. Pemasangan baharu bermula dari nombor semasa, tanpa makluman lama. */
  static void semak(Context c) throws Exception {
    HttpURLConnection h = (HttpURLConnection) new URL(SENARAI).openConnection(); h.setConnectTimeout(15000); h.setReadTimeout(15000); h.setUseCaches(false);
    try {
      if (h.getResponseCode() != 200) return; ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; try (InputStream i = h.getInputStream()) { while ((n = i.read(b)) > 0 && o.size() < 400000) o.write(b, 0, n); }
      JSONArray L = new JSONArray(o.toString("UTF-8")); if (L.length() == 0) return; JSONObject x = L.getJSONObject(0), t = x.getJSONObject(Aplikasi.t(c, "ms", "en")); int id = x.getInt("id");
      if (!simpanan(c).contains("id")) { dilihat(c, id); return; }
      papar(c, id, t.getString("tajuk"), t.getString("ringkas"));
    } finally { h.disconnect(); }
  }
}
