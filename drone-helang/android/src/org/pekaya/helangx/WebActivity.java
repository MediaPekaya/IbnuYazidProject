package org.pekaya.helangx;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/* Tetingkap sendiri (WebView) untuk HELANG X, sandaran kepada UtamaActivity. Kod dan model diambil dari laman langsung (disimpan oleh pekerja servis untuk kegunaan tanpa internet), jadi aplikasi sentiasa versi terbaharu. */
public class WebActivity extends Activity {
  static final String HOS = "drone-helang-x.web.app", LAMAN = "https://" + HOS + "/";
  static final String KLIEN_GOOGLE = "526855836734-7k8m2dg260n30330hecgs9bcd5klpak1.apps.googleusercontent.com"; // pengenal awam klien web projek drone-helang-x
  WebView w; int gugur; // berapa kali enjin paparan terhenti dalam sesi ini

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams p = getWindow().getAttributes(); p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; getWindow().setAttributes(p); }
    bina();
  }

  void bina() {
    w = new WebView(this); w.setBackgroundColor(Color.rgb(11, 13, 16)); setContentView(w);
    WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setUserAgentString(s.getUserAgentString() + " HelangXApp/3");
    w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.addJavascriptInterface(new Jambatan(), "HelangApk"); w.setWebChromeClient(new WebChromeClient());
    w.setWebViewClient(new WebViewClient() {
      /* laman lain dibuka di pelayar, jadi jambatan fail hanya boleh dicapai oleh laman HELANG X */
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { Uri u = r.getUrl(); if ("https".equals(u.getScheme()) && HOS.equals(u.getHost())) return false; if (r.isForMainFrame() && ("https".equals(u.getScheme()) || "http".equals(u.getScheme()))) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* tiada pelayar */ } return true; }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) v.loadDataWithBaseURL(LAMAN, "<meta name=viewport content='width=device-width'><body style='margin:0;height:100vh;display:grid;place-content:center;gap:18px;justify-items:center;background:#0b0d10;color:#f3f1ec;font:16px sans-serif;text-align:center'><div>Bukaan pertama memerlukan internet.</div><button onclick=\"location.replace('" + LAMAN + "')\" style='padding:12px 26px;border:0;border-radius:10px;background:#e3b673;color:#1b140a;font:600 16px sans-serif'>Cuba lagi</button>", "text/html", "utf-8", null); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (v == w) { ((android.view.ViewGroup) v.getParent()).removeView(v); v.destroy(); if (++gugur < 4) bina(); else buntu(); } return true; }
    });
    if (Build.VERSION.SDK_INT >= 26) w.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
    int j = Math.min(2, Jaga.simpan(this).getInt("jatuh", 0) + gugur); w.loadUrl(j > 0 ? LAMAN + "?jimat=" + j : LAMAN); w.requestFocus();
  }

  /* enjin paparan terhenti berulang kali: jangan tutup aplikasi, beri jalan lain */
  void buntu() {
    android.widget.LinearLayout l = new android.widget.LinearLayout(this); l.setOrientation(android.widget.LinearLayout.VERTICAL); l.setGravity(android.view.Gravity.CENTER); l.setBackgroundColor(Color.rgb(11, 13, 16)); w = null;
    android.widget.TextView t = new android.widget.TextView(this); t.setText("Memori telefon penuh. Tutup aplikasi lain, kemudian cuba lagi."); t.setTextColor(Color.rgb(243, 241, 236)); t.setTextSize(17); t.setGravity(android.view.Gravity.CENTER); t.setPadding(40, 0, 40, 40); l.addView(t);
    android.widget.Button a = new android.widget.Button(this), p = new android.widget.Button(this); a.setText("Cuba lagi"); a.setOnClickListener(v -> { gugur = 2; bina(); }); p.setText("Buka dalam pelayar"); p.setOnClickListener(v -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(LAMAN))); } catch (Exception e) { /* tiada pelayar */ } });
    for (android.widget.Button b : new android.widget.Button[]{a, p}) l.addView(b, new android.widget.LinearLayout.LayoutParams(-2, -2)); setContentView(l);
  }

  /* pilih akaun Google yang ada dalam telefon; token identiti dipulangkan kepada laman */
  void akaunGoogle() {
    try {
      GetCredentialRequest q = new GetCredentialRequest.Builder().addCredentialOption(new GetSignInWithGoogleOption.Builder(KLIEN_GOOGLE).build()).build();
      CredentialManager.create(this).getCredentialAsync(this, q, new CancellationSignal(), this::runOnUiThread, new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
        @Override public void onResult(GetCredentialResponse h) { try { jawabGoogle(GoogleIdTokenCredential.createFrom(h.getCredential().getData()).getIdToken(), ""); } catch (Exception e) { jawabGoogle(null, "Akaun Google tidak dapat dibaca"); } }
        @Override public void onError(GetCredentialException e) { String m = String.valueOf(e.getMessage()); jawabGoogle(null, e instanceof GetCredentialCancellationException && !m.startsWith("[") ? "batal" : m); }
      });
    } catch (Throwable e) { jawabGoogle(null, "Perkhidmatan Google tiada pada peranti ini"); }
  }
  void jawabGoogle(String token, String sebab) { runOnUiThread(() -> { if (w != null) w.evaluateJavascript("window.hlxGoogle&&window.hlxGoogle(" + (token == null ? "null" : org.json.JSONObject.quote(token)) + "," + org.json.JSONObject.quote(sebab) + ")", null); }); }

  void penuh() {
    if (Build.VERSION.SDK_INT >= 30) { getWindow().setDecorFitsSystemWindows(false); WindowInsetsController c = getWindow().getInsetsController(); if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); } }
    else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) penuh(); }
  @Override protected void onResume() { super.onResume(); Jaga.hidup(this, true); if (w != null) w.onResume(); }
  @Override protected void onPause() { Jaga.hidup(this, false); if (w != null) w.onPause(); super.onPause(); }
  @Override protected void onDestroy() { if (w != null) { WebView v = w; w = null; ((android.view.ViewGroup) v.getParent()).removeView(v); v.destroy(); } super.onDestroy(); }
  /* butang kembali: tutup panel atau balik ke paparan terbang dahulu, kemudian barulah keluar */
  @Override public void onBackPressed() { if (w == null) { moveTaskToBack(true); return; } w.evaluateJavascript("(()=>{const l=document.querySelector('#lihat');if(l&&!l.hidden){l.click();return 1}if(document.body.classList.contains('pilih')){document.body.classList.remove('pilih');return 1}const t=document.querySelector('#tetapan');if(t&&!t.hidden){t.hidden=true;return 1}if(document.body.dataset.hal&&document.body.dataset.hal!=='terbang'){document.querySelector('#tab [data-h=terbang]').click();return 1}return 0})()", r -> { if (!"1".equals(r)) moveTaskToBack(true); }); }

  /* simpan gambar dan video ke galeri telefon: Pictures/HELANG X dan Movies/HELANG X */
  class Jambatan {
    class Fail { OutputStream o; Uri u; File f; }
    final ConcurrentHashMap<String, Fail> buka = new ConcurrentHashMap<>();
    @JavascriptInterface public void google() { runOnUiThread(WebActivity.this::akaunGoogle); }
    @JavascriptInterface public String mula(String nama, String jenis) {
      try {
        boolean video = jenis.startsWith("video/"); if (!video && !jenis.startsWith("image/")) return ""; nama = nama.replaceAll("[^A-Za-z0-9._ -]", "_"); String folder = video ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES; Fail x = new Fail();
        if (Build.VERSION.SDK_INT >= 29) { ContentResolver r = getContentResolver(); ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, nama); v.put(MediaStore.MediaColumns.MIME_TYPE, jenis); v.put(MediaStore.MediaColumns.RELATIVE_PATH, folder + "/HELANG X"); v.put(MediaStore.MediaColumns.IS_PENDING, 1); x.u = r.insert(video ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); x.o = r.openOutputStream(x.u); }
        else { if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) { runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1)); return ""; } File d = new File(Environment.getExternalStoragePublicDirectory(folder), "HELANG X"); d.mkdirs(); x.f = new File(d, nama); x.o = new FileOutputStream(x.f); }
        String id = UUID.randomUUID().toString(); buka.put(id, x); return id;
      } catch (Exception e) { return ""; }
    }
    @JavascriptInterface public boolean keping(String id, String d) { Fail x = buka.get(id); if (x == null) return false; try { x.o.write(Base64.decode(d, Base64.DEFAULT)); return true; } catch (Exception e) { return false; } }
    @JavascriptInterface public boolean siap(String id) {
      Fail x = buka.remove(id); if (x == null) return false;
      try { x.o.close(); if (x.u != null) { ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.IS_PENDING, 0); getContentResolver().update(x.u, v, null, null); } else MediaScannerConnection.scanFile(WebActivity.this, new String[]{x.f.getPath()}, null, null); return true; } catch (Exception e) { return false; }
    }
    @JavascriptInterface public void batal(String id) { Fail x = buka.remove(id); if (x == null) return; try { x.o.close(); } catch (Exception e) { /* sudah tertutup */ } if (x.u != null) getContentResolver().delete(x.u, null, null); else x.f.delete(); }
  }
}
