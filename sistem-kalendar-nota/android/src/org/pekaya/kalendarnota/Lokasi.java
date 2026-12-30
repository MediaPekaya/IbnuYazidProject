package org.pekaya.kalendarnota;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;

/**
 * Lokasi terus daripada telefon (rangkaian, GPS dan gabungan), tanpa perkhidmatan Google, jadi berfungsi juga pada Huawei dan Honor.
 * Hanya kedudukan yang dibundarkan kira-kira 1 km diberi kepada laman: cukup untuk zon, tidak mendedahkan alamat rumah.
 */
final class Lokasi {
  interface Balas { void siap(double lat, double lon, String sebab); }
  static final long SEGAR = 2 * 3600000L, LAMA = 7 * 86400000L, HAD = 45000L;
  static boolean boleh(Context c) { return c.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED || c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED; }
  static boolean hidup(Context c) {
    LocationManager m = c.getSystemService(LocationManager.class); if (m == null) return false;
    return Build.VERSION.SDK_INT >= 28 ? m.isLocationEnabled() : Settings.Secure.getInt(c.getContentResolver(), Settings.Secure.LOCATION_MODE, 0) != 0;
  }
  static double bundar(double v) { return Math.round(v * 100) / 100.0; }

  private final LocationManager m; private final Balas b; private final Handler h = new Handler(Looper.getMainLooper()); private boolean siap = false; private Location terakhir;
  private final LocationListener dengar = new LocationListener() {
    @Override public void onLocationChanged(Location l) { if (l != null) tamat(l); }
    @Override public void onStatusChanged(String p, int s, Bundle x) { } @Override public void onProviderEnabled(String p) { } @Override public void onProviderDisabled(String p) { }
  };
  private Lokasi(Context c, Balas b) { m = c.getSystemService(LocationManager.class); this.b = b; }

  /** Dipanggil pada bebenang utama. Sebab: "" berjaya, "izin" tiada kebenaran, "mati" lokasi telefon dimatikan, "gagal" tiada isyarat. */
  static void cari(Context c, Balas b) {
    if (!boleh(c)) { b.siap(0, 0, "izin"); return; } if (!hidup(c)) { b.siap(0, 0, "mati"); return; } new Lokasi(c.getApplicationContext(), b).mula();
  }
  private void mula() {
    for (String p : m.getAllProviders()) try { Location l = m.getLastKnownLocation(p); if (l != null && (terakhir == null || l.getTime() > terakhir.getTime())) terakhir = l; } catch (SecurityException | IllegalArgumentException e) { /* pembekal ini perlukan kebenaran lain */ }
    if (terakhir != null && umur() < SEGAR) { tamat(terakhir); return; }
    int n = 0; for (String p : m.getProviders(true)) { if (LocationManager.PASSIVE_PROVIDER.equals(p)) continue; try { m.requestLocationUpdates(p, 0L, 0f, dengar, Looper.getMainLooper()); n++; } catch (SecurityException | IllegalArgumentException e) { /* cuba pembekal lain */ } }
    if (n == 0) { tamat(terakhir != null && umur() < LAMA ? terakhir : null); return; }
    h.postDelayed(() -> tamat(terakhir != null && umur() < LAMA ? terakhir : null), HAD);
  }
  private long umur() { return System.currentTimeMillis() - terakhir.getTime(); }
  private void tamat(Location l) {
    if (siap) return; siap = true; h.removeCallbacksAndMessages(null); try { m.removeUpdates(dengar); } catch (SecurityException e) { /* kebenaran ditarik balik */ }
    if (l == null) b.siap(0, 0, "gagal"); else b.siap(bundar(l.getLatitude()), bundar(l.getLongitude()), "");
  }
}
