package org.pekaya.kalendarnota;

import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.widget.Toast;

/** Butang "Salin kod" dalam notifikasi: kod terus masuk ke papan keratan tanpa membuka aplikasi. */
public class SalinReceiver extends BroadcastReceiver {
  static void salin(Context c, String t) { c.getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Kalendar Nota", t)); }
  @Override public void onReceive(Context c, Intent i) {
    String kod = i.getStringExtra("kod"); if (kod == null || kod.isEmpty()) return;
    salin(c, kod); Toast.makeText(c, Aplikasi.t(c, "Kod disalin: ", "Code copied: ") + kod, Toast.LENGTH_LONG).show();
  }
}
