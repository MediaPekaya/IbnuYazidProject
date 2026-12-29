package org.pekaya.helangx;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import com.google.androidbrowserhelper.trusted.LauncherActivity;
import com.google.androidbrowserhelper.trusted.TwaLauncher;

/* Pintu masuk. Cara utama: laman HELANG X dibuka skrin penuh oleh enjin pelayar telefon (Trusted Web Activity). Di situ grafik berjalan dalam proses berasingan, jadi memori grafik yang penuh tidak menutup aplikasi.
   Telefon tanpa pelayar yang menyokongnya: WebActivity (tetingkap sendiri). */
public class UtamaActivity extends LauncherActivity {
  boolean pelayar;

  @Override protected void onCreate(Bundle b) { pelayar = Jaga.pelayar(this); super.onCreate(b); if (!pelayar && !isFinishing()) { sendiri(this); finish(); } }
  @Override protected boolean shouldLaunchImmediately() { return pelayar; }
  @Override protected Uri getLaunchingUrl() { return Uri.parse(WebActivity.LAMAN); }
  @Override protected TwaLauncher.FallbackStrategy getFallbackStrategy() { return (c, bina, pakej, siap) -> { Jaga.simpan(c).edit().putBoolean("tiadaPelayar", true).putString("enjin", "sendiri").commit(); sendiri(c); if (siap != null) siap.run(); }; }
  static void sendiri(Context c) { c.startActivity(new Intent(c, WebActivity.class)); }
}
