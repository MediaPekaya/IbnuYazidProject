package org.pekaya.kalendarnota;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Jadual penggera asli: berbunyi walaupun aplikasi ditutup atau telefon dimulakan semula. */
final class Penggera {
  static final String[][] BUNYI = {{"kotak_muzik", "Kotak Muzik", "Music Box"}, {"kalimba", "Kalimba", "Kalimba"}, {"loceng_angin", "Loceng Angin", "Wind Chime"}, {"burung_pagi", "Burung Pagi", "Morning Birds"}, {"marimba_ceria", "Marimba Ceria", "Happy Marimba"}};
  static SharedPreferences simpanan(Context c) { return c.getSharedPreferences("penggera", Context.MODE_PRIVATE); }

  static void saluran(Context c) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    for (String[] b : BUNYI) {
      NotificationChannel s = new NotificationChannel("ingat_" + b[0], Aplikasi.t(c, "Peringatan: " + b[1], "Reminder: " + b[2]), NotificationManager.IMPORTANCE_HIGH);
      int id = c.getResources().getIdentifier(b[0], "raw", c.getPackageName());
      s.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + id), a);
      s.enableVibration(true); s.setVibrationPattern(new long[]{0, 250, 120, 250, 120, 500}); s.enableLights(true); s.setLightColor(0xFFFF7FA8); s.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
      nm.createNotificationChannel(s);
    }
    /* semasa aplikasi terbuka: laman sendiri berbunyi, jadi notifikasi di bar tanpa bunyi kedua */
    NotificationChannel q = new NotificationChannel(SENYAP, Aplikasi.t(c, "Peringatan semasa aplikasi terbuka", "Reminders while the app is open"), NotificationManager.IMPORTANCE_HIGH); q.setSound(null, null); q.enableVibration(false); q.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); nm.createNotificationChannel(q);
  }
  static final String SENYAP = "ingat_senyap";

  /** Penggera jam: paling tahan terhadap penjimat bateri Huawei/Honor. Jika tidak dibenarkan, guna penggera biasa. */
  private static void pasang(Context c, AlarmManager am, long t, PendingIntent x) {
    try {
      if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) { am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, buka(c)), x); return; }
    } catch (SecurityException e) { android.util.Log.w("KalendarNota", e); }
    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, x);
  }
  private static PendingIntent buka(Context c) { return PendingIntent.getActivity(c, 0, new Intent(c, UtamaActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }

  /** Notifikasi ujian 5 saat dari sekarang, melalui laluan penggera yang sebenar. */
  static void cuba(Context c, String bunyi) {
    try { JSONObject o = new JSONObject().put("id", "cuba").put("tajuk", "Kalendar Nota").put("isi", Aplikasi.t(c, "Notifikasi berfungsi pada peranti ini.", "Notifications work on this device.")).put("bunyi", bunyi).put("cuba", true); pasang(c, c.getSystemService(AlarmManager.class), System.currentTimeMillis() + 5000, niat(c, 9999, o)); } catch (Exception e) { android.util.Log.w("KalendarNota", e); }
  }

  private static PendingIntent niat(Context c, int i, JSONObject o) {
    Intent n = new Intent(c, PenggeraReceiver.class).setAction("org.pekaya.kalendarnota.INGAT").setData(Uri.parse("penggera:" + i));
    if (o != null) n.putExtra("d", o.toString());
    return PendingIntent.getBroadcast(c, i, n, (o == null ? PendingIntent.FLAG_NO_CREATE : PendingIntent.FLAG_UPDATE_CURRENT) | PendingIntent.FLAG_IMMUTABLE);
  }

  static synchronized void jadual(Context c, String json) {
    AlarmManager am = c.getSystemService(AlarmManager.class); SharedPreferences p = simpanan(c);
    for (int i = 0; i < p.getInt("bil", 0); i++) { PendingIntent x = niat(c, i, null); if (x != null) { am.cancel(x); x.cancel(); } }
    int n = 0;
    try {
      JSONArray L = new JSONArray(json); long kini = System.currentTimeMillis();
      for (int i = 0; i < L.length() && n < 100; i++) {
        JSONObject o = L.getJSONObject(i); long t = o.getLong("masa"); if (t <= kini) continue; pasang(c, am, t, niat(c, n++, o));
      }
    } catch (Exception e) { android.util.Log.w("KalendarNota", e); }
    p.edit().putString("json", json).putInt("bil", n).apply();
  }

  static void papar(Context c, String d, boolean terbuka) {
    try {
      JSONObject o = new JSONObject(d); saluran(c); String b = o.optString("bunyi", BUNYI[0][0]); boolean ada = false; for (String[] x : BUNYI) ada |= x[0].equals(b); if (!ada) b = BUNYI[0][0];
      String saluran = terbuka && !o.optBoolean("cuba") ? SENYAP : "ingat_" + b;
      Notification n = new Notification.Builder(c, saluran).setShowWhen(true).setSmallIcon(R.drawable.loceng).setColor(0xFFD13A76).setContentTitle(o.optString("tajuk", Aplikasi.t(c, "Peringatan", "Reminder"))).setContentText(o.optString("isi")).setStyle(new Notification.BigTextStyle().bigText(o.optString("isi"))).setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC).setAutoCancel(true).setContentIntent(buka(c)).build();
      c.getSystemService(NotificationManager.class).notify(o.optString("id").hashCode(), n);
    } catch (Exception e) { android.util.Log.w("KalendarNota", e); }
  }
}
