package org.pekaya.kalendarnota;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Pasang semula penggera selepas telefon dihidupkan atau aplikasi dikemas kini. */
public class MulaReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) { Penggera.jadual(c, Penggera.simpanan(c).getString("json", "[]")); }
}
