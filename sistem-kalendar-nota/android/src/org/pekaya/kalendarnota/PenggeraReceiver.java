package org.pekaya.kalendarnota;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class PenggeraReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) { String d = i.getStringExtra("d"); if (d != null && !UtamaActivity.dihadapan) Penggera.papar(c, d); }
}
