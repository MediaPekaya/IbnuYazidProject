package org.pekaya.kalendarnota;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Pasang semula penggera selepas telefon dihidupkan atau aplikasi dikemas kini. */
public class MulaReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) { KemasKini.bersih(c); c.getSystemService(android.app.NotificationManager.class).cancel("kemas", 1); }
    Penggera.jadual(c, Penggera.simpanan(c).getString("json", "[]"));
  }
}
