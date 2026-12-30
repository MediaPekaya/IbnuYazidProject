package org.pekaya.kalendarnota;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

/** Push Firebase: sampai walaupun aplikasi ditutup. */
public class PushService extends FirebaseMessagingService {
  @Override public void onMessageReceived(RemoteMessage m) {
    Map<String, String> d = m.getData(); try { Makluman.papar(getApplicationContext(), Integer.parseInt(d.getOrDefault("kk", "0")), d.get("tajuk"), d.getOrDefault("isi", ""), d.getOrDefault("kod", "")); } catch (NumberFormatException e) { /* bukan mesej kita */ }
    try { Makluman.semakSegera(getApplicationContext()); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); }
  }
}
