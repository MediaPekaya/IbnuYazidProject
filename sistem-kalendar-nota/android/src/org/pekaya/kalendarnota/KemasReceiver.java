package org.pekaya.kalendarnota;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

/** Keputusan pemasangan di latar belakang. Jika Android mahu persetujuan pengguna, keluarkan notifikasi dan jangan ganggu skrin. */
public class KemasReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE); if (s == PackageInstaller.STATUS_SUCCESS) return;
    android.util.Log.i("KalendarNota", "pasang " + s + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
    if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) try { c.getPackageManager().getPackageInstaller().abandonSession(i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1)); } catch (RuntimeException e) { /* sesi sudah tiada */ }
    if (s != PackageInstaller.STATUS_FAILURE_ABORTED) KemasKini.maklum(c, KemasKini.simpanan(c).getInt("cuba", 0));
  }
}
