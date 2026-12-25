package org.pekaya.kalendarnota;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.provider.MediaStore;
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
import android.widget.FrameLayout;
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
  private WebView web; private ValueCallback<Uri[]> pilihFail; private String masukTunda; private boolean sedia = false; private GeolocationPermissions.Callback geo; private String geoAsal;
  private final ConcurrentHashMap<String, Fail> fail = new ConcurrentHashMap<>();
  private static class Fail { String nama, jenis; File f; OutputStream o; }

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s); Penggera.saluran(this); FrameLayout akar = new FrameLayout(this); akar.setBackgroundColor(0xFFFFF1F6); web = new WebView(this); akar.addView(web, new FrameLayout.LayoutParams(-1, -1)); setContentView(akar);
    if (Build.VERSION.SDK_INT >= 30) akar.setOnApplyWindowInsetsListener((v, in) -> { Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); if (Build.VERSION.SDK_INT >= 35) v.setPadding(b.left, b.top, b.right, b.bottom); return Build.VERSION.SDK_INT >= 35 ? WindowInsets.CONSUMED : v.onApplyWindowInsets(in); });
    WebSettings w = web.getSettings(); w.setJavaScriptEnabled(true); w.setDomStorageEnabled(true); w.setDatabaseEnabled(true); w.setMediaPlaybackRequiresUserGesture(false); w.setAllowFileAccess(false); w.setAllowContentAccess(false); w.setGeolocationEnabled(true); w.setTextZoom(100); w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); w.setUserAgentString(w.getUserAgentString() + " KalendarNotaApp/1");
    web.setBackgroundColor(0xFFFFF1F6); web.setOverScrollMode(WebView.OVER_SCROLL_NEVER); web.addJavascriptInterface(new Jambatan(), "KNApp"); web.setWebViewClient(new Klien()); web.setWebChromeClient(new Krom());
    terima(getIntent()); if (s == null || web.restoreState(s) == null) web.loadUrl(LAMAN);
  }
  @Override protected void onSaveInstanceState(Bundle s) { super.onSaveInstanceState(s); if (web != null) web.saveState(s); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); terima(i); }
  private void terima(Intent i) { Uri u = i == null ? null : i.getData(); if (u != null && "kalendarnota".equals(u.getScheme()) && u.getEncodedFragment() != null) { masukTunda = u.getEncodedFragment(); hantarMasuk(); } }
  private void hantarMasuk() { if (sedia && masukTunda != null) { js("window.knMasuk&&window.knMasuk(" + JSONObject.quote(masukTunda) + ")"); masukTunda = null; } }
  private void js(String k) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(k, null); }); }
  @Override protected void onResume() { super.onResume(); dihadapan = true; if (web != null) { web.onResume(); web.resumeTimers(); } }
  @Override protected void onPause() { super.onPause(); dihadapan = false; if (web == null) return; web.onPause(); web.postDelayed(() -> { if (!dihadapan && web != null) web.pauseTimers(); }, 4000); }
  @Override protected void onDestroy() { dihadapan = false; if (web != null) { web.resumeTimers(); web.destroy(); web = null; } super.onDestroy(); }
  @Override public void onBackPressed() { if (web == null) { finish(); return; } web.evaluateJavascript("!!(window.knBalik&&window.knBalik())", v -> { if (!"true".equals(v)) moveTaskToBack(true); }); }

  /** Pop-up akaun Google yang sedia ada dalam telefon. Jika telefon tiada perkhidmatan Google, laman guna pelayar. */
  private void pilihGoogle() {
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

  private void luar(Uri u) { String p = u.getScheme() == null ? "" : u.getScheme(); if (!p.matches("https|http|mailto|tel|geo")) return; try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { Toast.makeText(this, "Tiada aplikasi untuk membuka pautan ini", Toast.LENGTH_LONG).show(); } }

  private class Klien extends WebViewClient {
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { Uri u = r.getUrl(); if ("https".equals(u.getScheme()) && HOS.equals(u.getHost())) return false; if (r.isForMainFrame()) { luar(u); return true; } return false; }
    @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap b) { sedia = false; }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) v.loadDataWithBaseURL("https://" + HOS + "/luar-talian", "<meta name=viewport content='width=device-width'><body style='margin:0;height:100vh;display:grid;place-content:center;text-align:center;font:17px sans-serif;background:linear-gradient(135deg,#ffe9f1,#e4f3ff);color:#33304a'><h2>Tiada sambungan internet</h2><p>Aplikasi akan disambung semula secara automatik.</p><script>const c=()=>fetch('/version.json?'+Date.now(),{cache:'no-store'}).then(()=>location.replace('/#kalendar')).catch(()=>{});setInterval(c,3000);addEventListener('online',c)</script>", "text/html", "utf-8", null); }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { web = null; recreate(); return true; }
  }
  private class Krom extends WebChromeClient {
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { if (pilihFail != null) pilihFail.onReceiveValue(null); pilihFail = cb; Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE); try { startActivityForResult(Intent.createChooser(i, "Pilih gambar"), 7); } catch (ActivityNotFoundException e) { pilihFail = null; return false; } return true; }
    @Override public void onGeolocationPermissionsShowPrompt(String asal, GeolocationPermissions.Callback cb) { if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) { cb.invoke(asal, true, false); return; } geo = cb; geoAsal = asal; requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION}, 8); }
  }
  @Override protected void onActivityResult(int q, int r, Intent d) {
    super.onActivityResult(q, r, d); if (q != 7 || pilihFail == null) return; Uri[] u = null;
    if (r == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) { u = new Uri[c.getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = c.getItemAt(i).getUri(); } else if (d.getData() != null) u = new Uri[]{d.getData()}; }
    pilihFail.onReceiveValue(u); pilihFail = null;
  }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) { super.onRequestPermissionsResult(q, p, g); boolean ok = false; for (int x : g) ok |= x == PackageManager.PERMISSION_GRANTED; if (q == 8 && geo != null) { geo.invoke(geoAsal, ok, false); geo = null; } if (q == 9) js("window.knIzin&&window.knIzin()"); }

  private Uri keMuatTurun(Fail f) throws Exception {
    if (Build.VERSION.SDK_INT >= 29) { ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, f.nama); v.put(MediaStore.MediaColumns.MIME_TYPE, f.jenis); v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Kalendar Nota"); Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); try (OutputStream o = getContentResolver().openOutputStream(u); InputStream i = new FileInputStream(f.f)) { salin(i, o); } return u; }
    if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) { requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 10); throw new Exception("Benarkan simpanan, kemudian cuba sekali lagi"); }
    File d = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Kalendar Nota"); d.mkdirs(); File k = new File(d, f.nama); try (OutputStream o = new FileOutputStream(k); InputStream i = new FileInputStream(f.f)) { salin(i, o); } android.media.MediaScannerConnection.scanFile(this, new String[]{k.getPath()}, new String[]{f.jenis}, null); return null;
  }
  private static void salin(InputStream i, OutputStream o) throws Exception { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); }

  /** Fungsi yang boleh dipanggil oleh laman (hanya laman sendiri dimuatkan dalam WebView ini). */
  private class Jambatan {
    @JavascriptInterface public int versi() { return 2; }
    @JavascriptInterface public void google() { runOnUiThread(UtamaActivity.this::pilihGoogle); }
    @JavascriptInterface public void sedia() { runOnUiThread(() -> { UtamaActivity.this.sedia = true; hantarMasuk(); }); }
    @JavascriptInterface public void jadual(String j) { Penggera.jadual(getApplicationContext(), j); }
    @JavascriptInterface public boolean statusNotif() { return getSystemService(NotificationManager.class).areNotificationsEnabled(); }
    @JavascriptInterface public void izinNotif() { runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && (shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS) || !Penggera.simpanan(UtamaActivity.this).getBoolean("pernah", false))) { Penggera.simpanan(UtamaActivity.this).edit().putBoolean("pernah", true).apply(); requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9); } else if (!statusNotif()) startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); }); }
    @JavascriptInterface public void bukaLuar(String u) { runOnUiThread(() -> luar(Uri.parse(u))); }
    @JavascriptInterface public void failMula(String id, String nama, String jenis) { try { Fail f = new Fail(); f.nama = nama.replaceAll("[\\\\/:*?\"<>|\\n]", " "); f.jenis = jenis; f.f = File.createTempFile("kn", null, getCacheDir()); f.o = new FileOutputStream(f.f); fail.put(id, f); } catch (Exception e) { gagal(e); } }
    @JavascriptInterface public void failIsi(String id, String b64) { try { fail.get(id).o.write(Base64.decode(b64, Base64.DEFAULT)); } catch (Exception e) { gagal(e); } }
    @JavascriptInterface public void failTamat(String id) { Fail f = fail.remove(id); try { f.o.close(); Uri u = keMuatTurun(f); f.f.delete(); runOnUiThread(() -> { Toast.makeText(UtamaActivity.this, "Disimpan dalam Muat Turun / Kalendar Nota", Toast.LENGTH_LONG).show(); if (u != null) try { startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, f.jenis).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); } catch (ActivityNotFoundException e) { /* tiada pembuka fail: fail tetap tersimpan */ } }); } catch (Exception e) { gagal(e); } }
    @JavascriptInterface public void failCetak(String id) { Fail f = fail.remove(id); try { f.o.close(); runOnUiThread(() -> getSystemService(PrintManager.class).print(f.nama, new CetakPdf(f), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build())); } catch (Exception e) { gagal(e); } }
    private void gagal(Exception e) { runOnUiThread(() -> Toast.makeText(UtamaActivity.this, e.getMessage() == null ? "Fail tidak dapat disimpan" : e.getMessage(), Toast.LENGTH_LONG).show()); }
  }
  private static class CetakPdf extends PrintDocumentAdapter {
    final Fail f; CetakPdf(Fail f) { this.f = f; }
    @Override public void onLayout(PrintAttributes a, PrintAttributes b, CancellationSignal s, LayoutResultCallback cb, Bundle x) { if (s.isCanceled()) { cb.onLayoutCancelled(); return; } cb.onLayoutFinished(new PrintDocumentInfo.Builder(f.nama).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), !b.equals(a)); }
    @Override public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal s, WriteResultCallback cb) { try (InputStream i = new FileInputStream(f.f); OutputStream o = new FileOutputStream(d.getFileDescriptor())) { salin(i, o); cb.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES}); } catch (Exception e) { cb.onWriteFailed(e.getMessage()); } }
    @Override public void onFinish() { f.f.delete(); }
  }
}
