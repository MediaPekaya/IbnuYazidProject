package org.pekaya.kalendarnota;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.provider.Settings;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ConcurrentHashMap;
import org.json.JSONObject;

/** Bingkai asli yang memuat laman langsung, jadi setiap kemas kini masuk sendiri tanpa pasang semula. */
public class UtamaActivity extends Activity {
  static final String HOS = "kalendar-nota-bayu.firebaseapp.com", LAMAN = "https://" + HOS + "/#kalendar";
  /** ID klien web projek Firebase (awam, bukan rahsia): token Google dikeluarkan untuk klien ini. */
  static final String KLIEN_WEB = "635813719046-thjjhpv1pkpn3ep8co2ossm8lnk0gsbp.apps.googleusercontent.com";
  static volatile boolean dihadapan = false;
  private WebView web; private ValueCallback<Uri[]> pilihFail; private String masukTunda; private boolean sedia = false, baharu = false, notis = false, kemas = false; private GeolocationPermissions.Callback geo; private String geoAsal;
  private final ConcurrentHashMap<String, Fail> fail = new ConcurrentHashMap<>();
  private static class Fail { String nama, jenis; File f; OutputStream o; }

  private FrameLayout akar; private int paparanMati = 0; private boolean pulih = false, hidup = false; private android.view.View skrinPulih;
  static final long HAD_MULA = 30000;
  /** Jika laman tidak hidup dalam masa yang munasabah, jangan biar skrin kosong. Skrin pemulihan ditindih di atas dan hilang sendiri apabila laman siap. */
  private final Runnable pengawas = () -> { if (!hidup && !pulih && !isDestroyed() && dihadapan) paparPulih(t("Laman belum dimuat. Mungkin internet perlahan atau enjin paparan telefon terhenti.", "The page has not loaded. The internet may be slow or the phone's display engine has stopped.")); };
  private void lamanHidup() { hidup = true; akar.removeCallbacks(pengawas); if (skrinPulih != null && web != null) { akar.removeView(skrinPulih); skrinPulih = null; pulih = false; } }
  private void mulaPengawas() { akar.removeCallbacks(pengawas); if (!hidup && !pulih) akar.postDelayed(pengawas, HAD_MULA); }

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s); akar = new FrameLayout(this); akar.setBackgroundColor(0xFFFFF1F6); setContentView(akar);
    if (Build.VERSION.SDK_INT >= 35) akar.setOnApplyWindowInsetsListener((v, in) -> { Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(b.left, b.top, b.right, b.bottom); return WindowInsets.CONSUMED; });
    kadarTinggi(); terima(getIntent());
    SharedPreferences r = Aplikasi.rekod(this); if (r.getString("sebab", null) != null || Aplikasi.tahap(this) >= 3) { r.edit().remove("sebab").putInt("tahap", Math.min(2, Aplikasi.tahap(this))).commit(); paparPulih(null); return; }
    mulaWeb();
  }
  private void mulaWeb() {
    try { Penggera.saluran(this); Makluman.saluran(this); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); }
    try { pulih = hidup = false; skrinPulih = null; akar.removeAllViews(); if (web != null) web.destroy(); web = binaWeb(); akar.addView(web, new FrameLayout.LayoutParams(-1, -1)); web.loadUrl(LAMAN); mulaPengawas(); } catch (Throwable e) { web = null; android.util.Log.e("KalendarNota", "web", e); String j = android.util.Log.getStackTraceString(e); Aplikasi.rekod(this).edit().putString("akhir", j.substring(0, Math.min(3500, j.length()))).commit(); paparPulih(null); }
  }
  private WebView binaWeb() {
    WebView web = new WebView(this); WebSettings w = web.getSettings(); w.setJavaScriptEnabled(true); w.setDomStorageEnabled(true); w.setDatabaseEnabled(true); w.setMediaPlaybackRequiresUserGesture(false); w.setAllowFileAccess(false); w.setAllowContentAccess(false); w.setGeolocationEnabled(true); w.setTextZoom(100); w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); w.setUserAgentString(w.getUserAgentString() + " KalendarNotaApp/8");
    web.setBackgroundColor(0xFFFFF1F6); lajuPen(web); web.setOverScrollMode(WebView.OVER_SCROLL_NEVER); web.addJavascriptInterface(new Jambatan(), "KNApp"); web.setWebViewClient(new Klien()); web.setWebChromeClient(new Krom());
    if (Aplikasi.tahap(this) >= 2) web.setLayerType(android.view.View.LAYER_TYPE_SOFTWARE, null); /* pemacu grafik telefon bermasalah: lukis tanpa GPU */
    return web;
  }
  /** Skrin 90/120/144 Hz: minta kadar bingkai tertinggi pada resolusi yang sama supaya pen dan animasi benar-benar licin. */
  private void kadarTinggi() {
    try {
      android.view.Display.Mode kini = getWindowManager().getDefaultDisplay().getMode(), pilih = kini;
      for (android.view.Display.Mode m : getWindowManager().getDefaultDisplay().getSupportedModes()) if (m.getPhysicalWidth() == kini.getPhysicalWidth() && m.getPhysicalHeight() == kini.getPhysicalHeight() && m.getRefreshRate() > pilih.getRefreshRate() + .5f) pilih = m;
      android.view.WindowManager.LayoutParams a = getWindow().getAttributes(); a.preferredDisplayModeId = pilih.getModeId(); getWindow().setAttributes(a);
    } catch (Throwable e) { android.util.Log.w("KalendarNota", e); }
  }
  /** Pen: terima setiap titik sebaik dibaca oleh skrin, tanpa menunggu giliran bingkai (Android 11 ke atas). */
  @android.annotation.SuppressLint("ClickableViewAccessibility")
  private static void lajuPen(WebView w) { if (Build.VERSION.SDK_INT >= 30) w.setOnTouchListener((v, e) -> { if (e.getActionMasked() == android.view.MotionEvent.ACTION_DOWN && e.getToolType(0) == android.view.MotionEvent.TOOL_TYPE_STYLUS) v.requestUnbufferedDispatch(e); return false; }); }
  /** Skrin pemulihan: tunjuk punca, cuba lagi, atau guna pelayar. */
  private void paparPulih(String sebab) {
    pulih = true; if (skrinPulih != null) akar.removeView(skrinPulih); float d = getResources().getDisplayMetrics().density; int p = (int) (24 * d);
    LinearLayout k = new LinearLayout(this); k.setOrientation(LinearLayout.VERTICAL); k.setPadding(p, p * 2, p, p); k.setGravity(android.view.Gravity.CENTER_HORIZONTAL);
    TextView t = new TextView(this); t.setText(sebab == null ? t("Aplikasi terhenti sebelum ini", "The app stopped last time") : t("Aplikasi belum dapat dibuka", "The app could not open")); t.setTextSize(22); t.setTextColor(0xFF33304A); t.setGravity(android.view.Gravity.CENTER); k.addView(t);
    TextView n = new TextView(this); n.setText(t("Nota anda selamat. Tekan Buka semula. Jika masih terhenti, guna Buka dalam pelayar dan hantar gambar skrin ini kepada pembangun.", "Your notes are safe. Tap Open again. If it still stops, use Open in browser and send a screenshot of this page to the developer.")); n.setTextSize(15); n.setTextColor(0xFF5C5874); n.setGravity(android.view.Gravity.CENTER); n.setPadding(0, p / 2, 0, p / 2); k.addView(n);
    Button a = new Button(this); a.setText(t("Buka semula", "Open again")); a.setAllCaps(false); a.setOnClickListener(v -> mulaWeb()); k.addView(a);
    Button b = new Button(this); b.setText(t("Buka dalam pelayar", "Open in browser")); b.setAllCaps(false); b.setOnClickListener(v -> luar(Uri.parse("https://" + HOS + "/"))); k.addView(b);
    Button m = new Button(this); m.setText(t("Kemas kini aplikasi", "Update the app")); m.setAllCaps(false); m.setOnClickListener(v -> kemasKini((hal, pc) -> m.setText(hal.equals("muat") ? pc + "%" : hal.equals("terkini") ? t("Aplikasi sudah terkini", "The app is up to date") : hal.equals("gagal") ? t("Tidak berjaya. Cuba lagi", "Did not work. Try again") : t("Kemas kini aplikasi", "Update the app")))); k.addView(m);
    TextView r = new TextView(this); r.setText((sebab == null ? "" : sebab + "\n") + Aplikasi.diagnos(this)); r.setTextSize(11); r.setTextColor(0xFF6B6785); r.setTextIsSelectable(true); r.setPadding(0, p, 0, 0); k.addView(r);
    ScrollView sv = new ScrollView(this); sv.setBackgroundColor(0xFFFFF1F6); sv.setFillViewport(true); sv.addView(k); skrinPulih = sv; akar.addView(sv, new FrameLayout.LayoutParams(-1, -1));
  }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); terima(i); }
  private void terima(Intent i) { if (i != null && "org.pekaya.kalendarnota.BAHARU".equals(i.getAction())) { baharu = true; i.setAction(Intent.ACTION_MAIN); hantarMasuk(); }
    if (i != null && KemasKini.TINDAKAN.equals(i.getAction())) { kemas = true; i.setAction(Intent.ACTION_MAIN); hantarMasuk(); }
    if (i != null && Makluman.NOTIS.equals(i.getAction())) { notis = true; i.setAction(Intent.ACTION_MAIN); hantarMasuk(); }
    Uri u = i == null ? null : i.getData(); if (u != null && "kalendarnota".equals(u.getScheme()) && u.getEncodedFragment() != null) { masukTunda = u.getEncodedFragment(); hantarMasuk(); } }
  private void hantarMasuk() { if (sedia && baharu) { baharu = false; js("window.knBaharu&&window.knBaharu()"); } if (sedia && notis) { notis = false; js("window.knNotis&&window.knNotis()"); } if (sedia && kemas) { kemas = false; js("window.knBukaKemas&&window.knBukaKemas()"); } if (sedia && masukTunda != null) { js("window.knMasuk&&window.knMasuk(" + JSONObject.quote(masukTunda) + ")"); masukTunda = null; } }
  private void js(String k) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(k, null); }); }
  @Override protected void onResume() { super.onResume(); dihadapan = true; tandaHadapan(true); if (web != null) { web.onResume(); web.resumeTimers(); mulaPengawas(); } }
  private void tandaHadapan(boolean y) { if (Build.VERSION.SDK_INT < 30) Aplikasi.rekod(this).edit().putBoolean("dihadapan", y).commit(); }
  @Override protected void onPause() { super.onPause(); dihadapan = false; tandaHadapan(false); if (web == null) return; web.onPause(); web.postDelayed(() -> { if (!dihadapan && web != null) web.pauseTimers(); }, 4000); }
  @Override protected void onDestroy() { dihadapan = false; if (web != null) { web.resumeTimers(); web.destroy(); web = null; } super.onDestroy(); }
  @Override public void onBackPressed() { if (web == null || pulih) { finish(); return; } web.evaluateJavascript("!!(window.knBalik&&window.knBalik())", v -> { if (!"true".equals(v)) moveTaskToBack(true); }); }

  /** Pop-up akaun Google yang sedia ada dalam telefon. Jika telefon tiada perkhidmatan Google, laman guna pelayar. */
  private void pilihGoogle() {
    if (Aplikasi.rekod(this).getBoolean("tanpaGoogle", false)) { balasGoogle(null, "gagal"); return; }
    try {
      GetCredentialRequest r = new GetCredentialRequest.Builder().addCredentialOption(new GetSignInWithGoogleOption.Builder(KLIEN_WEB).build()).build();
      CredentialManager.create(this).getCredentialAsync(this, r, new CancellationSignal(), this::runOnUiThread, new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
        @Override public void onResult(GetCredentialResponse h) {
          try { Credential c = h.getCredential(); if (!(c instanceof CustomCredential) || !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) { balasGoogle(null, "gagal"); return; } balasGoogle(GoogleIdTokenCredential.createFrom(c.getData()).getIdToken(), ""); } catch (Exception e) { android.util.Log.w("KalendarNota", e); balasGoogle(null, "gagal"); }
        }
        /* "[16]" dan seumpamanya ialah ralat perkhidmatan Google, bukan pengguna yang membatalkan */
        @Override public void onError(GetCredentialException e) { android.util.Log.w("KalendarNota", e); String m = String.valueOf(e.getMessage()); balasGoogle(null, e instanceof GetCredentialCancellationException && !m.startsWith("[") ? "batal" : "gagal"); }
      });
    } catch (Throwable e) { android.util.Log.w("KalendarNota", e); balasGoogle(null, "gagal"); }
  }
  private void balasGoogle(String token, String sebab) { js("window.knGoogle&&window.knGoogle(" + (token == null ? "null" : JSONObject.quote(token)) + "," + JSONObject.quote(sebab) + ")"); }

  /* ---------- kemas kini aplikasi dari dalam aplikasi ---------- */
  interface Lapor { void apa(String hal, int n); }
  private final java.util.concurrent.atomic.AtomicBoolean sedangKemas = new java.util.concurrent.atomic.AtomicBoolean(); private File apkSedia; private Lapor laporKemas;
  /** muat turun → (sekali sahaja) benarkan sumber → pemasang Android. Hal: muat, izin, pasang, terkini, gagal. */
  private void kemasKini(Lapor l) {
    laporKemas = l; if (!sedangKemas.compareAndSet(false, true)) return;
    new Thread(() -> {
      try {
        KemasKini.Info v = KemasKini.semak(); if (v == null) { lapor("terkini", 0); return; }
        File f = KemasKini.ambil(this, v, n -> lapor("muat", n)); runOnUiThread(() -> pasang(f));
      } catch (Throwable e) { android.util.Log.w("KalendarNota", "kemas", e); lapor("gagal", 0); } finally { sedangKemas.set(false); }
    }).start();
  }
  private void lapor(String hal, int n) { runOnUiThread(() -> { if (laporKemas != null && !isDestroyed()) laporKemas.apa(hal, n); }); }
  private void pasang(File f) {
    apkSedia = f;
    if (!getPackageManager().canRequestPackageInstalls()) try { lapor("izin", 0); startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())), 12); return; } catch (ActivityNotFoundException e) { /* telefon ini bertanya sendiri semasa memasang */ }
    bukaPemasang();
  }
  private void bukaPemasang() { File f = apkSedia; apkSedia = null; if (f == null) return; try { KemasKini.bukaPemasang(this, f); lapor("pasang", 100); } catch (Throwable e) { android.util.Log.w("KalendarNota", "pasang", e); lapor("gagal", 0); } }

  /* ---------- lokasi ---------- */
  private void cariLokasi(boolean senyap) {
    SharedPreferences r = Aplikasi.rekod(this);
    if (Lokasi.boleh(this)) { Lokasi.cari(this, this::balasLokasi); return; }
    if (senyap && r.getBoolean("lokasiTolak", false)) { balasLokasi(0, 0, "izin"); return; }
    requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION}, 11);
  }
  private void balasLokasi(double la, double lo, String sebab) { js("window.knLokasi&&window.knLokasi(" + la + "," + lo + "," + JSONObject.quote(sebab) + ")"); }

  private String t(String ms, String en) { return Aplikasi.t(this, ms, en); }
  private void luar(Uri u) { String p = u.getScheme() == null ? "" : u.getScheme(); if (!p.matches("https|http|mailto|tel|geo")) return; try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { Toast.makeText(this, t("Tiada aplikasi untuk membuka pautan ini", "No app can open this link"), Toast.LENGTH_LONG).show(); } }

  private class Klien extends WebViewClient {
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { Uri u = r.getUrl(); if ("https".equals(u.getScheme()) && HOS.equals(u.getHost())) return false; if (r.isForMainFrame()) { luar(u); return true; } return false; }
    @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap b) { sedia = false; }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) lamanHidup(); if (r.isForMainFrame()) v.loadDataWithBaseURL("https://" + HOS + "/luar-talian", "<meta name=viewport content='width=device-width'><body style='margin:0;height:100vh;display:grid;place-content:center;text-align:center;font:17px sans-serif;background:linear-gradient(135deg,#ffe9f1,#e4f3ff);color:#33304a'><h2>" + t("Tiada sambungan internet", "No internet connection") + "</h2><p>" + t("Aplikasi akan disambung semula secara automatik.", "The app will reconnect by itself.") + "</p><script>const c=()=>fetch('/version.json?'+Date.now(),{cache:'no-store'}).then(()=>location.replace('/#kalendar')).catch(()=>{});setInterval(c,3000);addEventListener('online',c)</script>", "text/html", "utf-8", null); }
    /* Android mematikan enjin paparan (biasanya kurang memori): buang paparan lama dan bina semula; jangan berulang tanpa henti */
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      sedia = false; akar.removeView(v); v.destroy(); if (v != web) return true; web = null;
      if (++paparanMati > 2) { paparanMati = 0; paparPulih(t("Enjin paparan telefon terhenti berulang kali (", "The phone's display engine keeps stopping (") + (d.didCrash() ? t("ranap", "crash") : t("kurang memori", "low memory")) + ")."); } else akar.postDelayed(() -> { if (!isDestroyed() && web == null) mulaWeb(); }, 600);
      return true;
    }
  }
  private class Krom extends WebChromeClient {
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { if (pilihFail != null) pilihFail.onReceiveValue(null); pilihFail = cb; Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE); try { startActivityForResult(Intent.createChooser(i, t("Pilih gambar", "Choose a picture")), 7); } catch (ActivityNotFoundException e) { pilihFail = null; return false; } return true; }
    @Override public void onGeolocationPermissionsShowPrompt(String asal, GeolocationPermissions.Callback cb) { if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) { cb.invoke(asal, true, false); return; } geo = cb; geoAsal = asal; requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION}, 8); }
  }
  @Override protected void onActivityResult(int q, int r, Intent d) {
    super.onActivityResult(q, r, d); if (q == 12) { bukaPemasang(); return; } if (q != 7 || pilihFail == null) return; Uri[] u = null;
    if (r == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) { u = new Uri[c.getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = c.getItemAt(i).getUri(); } else if (d.getData() != null) u = new Uri[]{d.getData()}; }
    pilihFail.onReceiveValue(u); pilihFail = null;
  }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) { super.onRequestPermissionsResult(q, p, g); boolean ok = false; for (int x : g) ok |= x == PackageManager.PERMISSION_GRANTED; if (q == 8 && geo != null) { geo.invoke(geoAsal, ok, false); geo = null; } if (q == 9) js("window.knIzin&&window.knIzin()"); if (q == 10 && failTunda != null) { String id = failTunda; failTunda = null; if (ok) new Thread(() -> simpanFail(id)).start(); else { Fail f = fail.remove(id); if (f != null) f.f.delete(); balasFail(id, false, "izin"); } }
    if (q == 11 && g.length > 0) { Aplikasi.rekod(this).edit().putBoolean("lokasiTolak", !ok).apply(); if (ok) Lokasi.cari(this, this::balasLokasi); else balasLokasi(0, 0, "izin"); } else if (q == 11) balasLokasi(0, 0, "tunda"); }

  /** fail yang sudah disimpan, mengikut id laman → untuk butang Buka */
  private final ConcurrentHashMap<String, SimpanFail.Hasil> disimpan = new ConcurrentHashMap<>(); private volatile String failTunda;
  /** Simpan ke folder Download, kemudian beritahu laman: window.knFail(id, berjaya, nama). Android 8 dan 9 meminta kebenaran dahulu, dan fail disimpan sebaik dibenarkan. */
  private void simpanFail(String id) {
    Fail f = fail.get(id); if (f == null) return;
    if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) { failTunda = id; runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 10)); return; }
    fail.remove(id); try { SimpanFail.Hasil h = SimpanFail.simpan(getApplicationContext(), f.f, f.nama, f.jenis); disimpan.put(id, h); balasFail(id, true, h.nama); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); balasFail(id, false, String.valueOf(e.getMessage())); } finally { f.f.delete(); }
  }
  private void balasFail(String id, boolean ok, String nama) { js("window.knFail&&window.knFail(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(nama) + ")"); }
  private void bukaFail(SimpanFail.Hasil h) { runOnUiThread(() -> { try { startActivity(SimpanFail.buka(h)); } catch (Exception e) { Toast.makeText(this, t("Tiada aplikasi untuk membuka fail ini. Fail anda ada dalam folder Download.", "No app can open this file. It is in your Download folder."), Toast.LENGTH_LONG).show(); } }); }

  /** Fungsi yang boleh dipanggil oleh laman (hanya laman sendiri dimuatkan dalam WebView ini). */
  private class Jambatan {
    @JavascriptInterface public int versi() { return Aplikasi.VERSI; }
    @JavascriptInterface public void bahasa(String b) { android.content.Context c = getApplicationContext(); if (b.equals(Aplikasi.rekod(c).getString("bahasa", ""))) return; Aplikasi.rekod(c).edit().putString("bahasa", b).apply(); Penggera.saluran(c); Makluman.saluran(c); }
    @JavascriptInterface public boolean ringan() { return Aplikasi.tahap(getApplicationContext()) >= 1; }
    @JavascriptInterface public String diagnos() { return Aplikasi.diagnos(getApplicationContext()); }
    @JavascriptInterface public void google() { runOnUiThread(UtamaActivity.this::pilihGoogle); }
    @JavascriptInterface public void sedia() { runOnUiThread(() -> { UtamaActivity.this.sedia = true; lamanHidup(); hantarMasuk(); }); }
    @JavascriptInterface public void jadual(String j) { try { Penggera.jadual(getApplicationContext(), j); } catch (Throwable e) { android.util.Log.w("KalendarNota", e); } }
    @JavascriptInterface public void cubaNotif(String bunyi) { Penggera.cuba(getApplicationContext(), bunyi); }
    @JavascriptInterface public boolean statusNotif() { return getSystemService(NotificationManager.class).areNotificationsEnabled(); }
    @JavascriptInterface public void izinNotif() { runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && (shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS) || !Penggera.simpanan(UtamaActivity.this).getBoolean("pernah", false))) { Penggera.simpanan(UtamaActivity.this).edit().putBoolean("pernah", true).apply(); requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9); } else if (!statusNotif()) startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); }); }
    /** alamat push peranti ini → window.knTolak(token); kosong jika tiada perkhidmatan Google */
    @JavascriptInterface public void tolak() { Makluman.tolak(getApplicationContext(), t -> js("window.knTolak&&window.knTolak(" + JSONObject.quote(t) + ")")); }
    /** butang Kemas kini → window.knKemas(hal, peratus) */
    @JavascriptInterface public void kemasKini() { runOnUiThread(() -> UtamaActivity.this.kemasKini((hal, n) -> js("window.knKemas&&window.knKemas(" + JSONObject.quote(hal) + "," + n + ")"))); }
    /** kedudukan telefon → window.knLokasi(lat, lon, sebab); senyap = jangan tanya lagi jika kebenaran pernah ditolak */
    @JavascriptInterface public void lokasi(boolean senyap) { runOnUiThread(() -> cariLokasi(senyap)); }
    /** buka tetapan yang betul: suis lokasi telefon, atau kebenaran aplikasi */
    @JavascriptInterface public void bukaLokasi() { runOnUiThread(() -> { try { startActivity(Lokasi.boleh(UtamaActivity.this) ? new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS) : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { startActivity(new Intent(Settings.ACTION_SETTINGS)); } }); }
    @JavascriptInterface public void salin(String t) { runOnUiThread(() -> SalinReceiver.salin(UtamaActivity.this, t)); }
    @JavascriptInterface public void kkDilihat(int id) { Makluman.dilihat(getApplicationContext(), id); }
    @JavascriptInterface public void bukaLuar(String u) { runOnUiThread(() -> luar(Uri.parse(u))); }
    @JavascriptInterface public void failMula(String id, String nama, String jenis) { try { Fail f = new Fail(); f.nama = SimpanFail.namaBersih(nama); f.jenis = jenis; f.f = File.createTempFile("fail", null, getCacheDir()) /* awalan mesti sekurang-kurangnya 3 huruf; "kn" dalam APK 1.0–1.8 membuat semua simpanan PDF dan cetakan gagal */; f.o = new FileOutputStream(f.f); fail.put(id, f); } catch (Exception e) { gagal(e); } }
    @JavascriptInterface public void failIsi(String id, String b64) { try { fail.get(id).o.write(Base64.decode(b64, Base64.DEFAULT)); } catch (Exception e) { gagal(e); } }
    @JavascriptInterface public void failTamat(String id) { Fail f = fail.remove(id); try { f.o.close(); fail.put(id, f); UtamaActivity.this.simpanFail(id); } catch (Exception e) { gagal(e); } }
    /** simpan ke Download → window.knFail(id, berjaya, nama) */
    @JavascriptInterface public void failSimpan(String id) { Fail f = fail.get(id); if (f == null) { balasFail(id, false, "id"); return; } try { f.o.close(); UtamaActivity.this.simpanFail(id); } catch (Exception e) { fail.remove(id); balasFail(id, false, String.valueOf(e.getMessage())); } }
    @JavascriptInterface public void failBuka(String id) { SimpanFail.Hasil h = disimpan.get(id); if (h != null) bukaFail(h); }
    /** buka senarai Muat Turun telefon */
    @JavascriptInterface public void bukaDownload() { runOnUiThread(() -> { try { startActivity(new Intent(android.app.DownloadManager.ACTION_VIEW_DOWNLOADS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { Toast.makeText(UtamaActivity.this, t("Buka aplikasi Fail, kemudian folder Download.", "Open the Files app, then the Download folder."), Toast.LENGTH_LONG).show(); } }); }
    @JavascriptInterface public void failCetak(String id) { Fail f = fail.remove(id); try { f.o.close(); runOnUiThread(() -> getSystemService(PrintManager.class).print(f.nama, new CetakPdf(f), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build())); } catch (Exception e) { gagal(e); } }
    private void gagal(Exception e) { runOnUiThread(() -> Toast.makeText(UtamaActivity.this, e.getMessage() == null ? t("Fail tidak dapat disimpan", "The file could not be saved") : e.getMessage(), Toast.LENGTH_LONG).show()); }
  }
  private static class CetakPdf extends PrintDocumentAdapter {
    final Fail f; CetakPdf(Fail f) { this.f = f; }
    @Override public void onLayout(PrintAttributes a, PrintAttributes b, CancellationSignal s, LayoutResultCallback cb, Bundle x) { if (s.isCanceled()) { cb.onLayoutCancelled(); return; } cb.onLayoutFinished(new PrintDocumentInfo.Builder(f.nama).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), !b.equals(a)); }
    @Override public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal s, WriteResultCallback cb) { try (InputStream i = new FileInputStream(f.f); OutputStream o = new FileOutputStream(d.getFileDescriptor())) { SimpanFail.salin(i, o); cb.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES}); } catch (Exception e) { cb.onWriteFailed(e.getMessage()); } }
    @Override public void onFinish() { f.f.delete(); }
  }
}
