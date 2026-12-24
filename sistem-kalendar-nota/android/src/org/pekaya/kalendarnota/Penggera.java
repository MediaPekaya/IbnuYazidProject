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
  static final String[][] BUNYI = {{"kotak_muzik", "Kotak Muzik"}, {"kalimba", "Kalimba"}, {"loceng_angin", "Loceng Angin"}, {"burung_pagi", "Burung Pagi"}, {"marimba_ceria", "Marimba Ceria"}};
  static SharedPreferences simpanan(Context c) { return c.getSharedPreferences("penggera", Context.MODE_PRIVATE); }

  static void saluran(Context c) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    for (String[] b : BUNYI) {
      NotificationChannel s = new NotificationChannel("ingat_" + b[0], "Peringatan: " + b[1], NotificationManager.IMPORTANCE_HIGH);
      int id = c.getResources().getIdentifier(b[0], "raw", c.getPackageName());
      s.setSound(Uri.parse("android.resource://" + c.getPackageName() + "/" + id), a);
      s.enableVibration(true); s.setVibrationPattern(new long[]{0, 250, 120, 250, 120, 500}); s.enableLights(true); s.setLightColor(0xFFFF7FA8); s.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
      nm.createNotificationChannel(s);
    }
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
      JSONArray L = new JSONArray(json); long kini = System.currentTimeMillis(); boolean tepat = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
      for (int i = 0; i < L.length() && n < 100; i++) {
        JSONObject o = L.getJSONObject(i); long t = o.getLong("masa"); if (t <= kini) continue; PendingIntent x = niat(c, n++, o);
        if (tepat) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, x); else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, x);
      }
    } catch (Exception e) { android.util.Log.w("KalendarNota", e); }
    p.edit().putString("json", json).putInt("bil", n).apply();
  }

  static void papar(Context c, String d) {
    try {
      JSONObject o = new JSONObject(d); saluran(c); String b = o.optString("bunyi", BUNYI[0][0]); boolean ada = false; for (String[] x : BUNYI) ada |= x[0].equals(b); if (!ada) b = BUNYI[0][0];
      PendingIntent buka = PendingIntent.getActivity(c, 0, new Intent(c, UtamaActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
      Notification n = new Notification.Builder(c, "ingat_" + b).setSmallIcon(R.drawable.loceng).setColor(0xFFD13A76).setContentTitle(o.optString("tajuk", "Peringatan")).setContentText(o.optString("isi")).setStyle(new Notification.BigTextStyle().bigText(o.optString("isi"))).setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC).setAutoCancel(true).setContentIntent(buka).build();
      c.getSystemService(NotificationManager.class).notify(o.optString("id").hashCode(), n);
    } catch (Exception e) { android.util.Log.w("KalendarNota", e); }
  }
}
