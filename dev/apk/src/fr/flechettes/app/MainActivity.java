package fr.flechettes.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.*;
import java.util.Locale;

/** Affiche le jeu depuis internet : les mises a jour arrivent sans reinstaller. */
public class MainActivity extends Activity {
    static final String HOST = "yurei54.github.io", JEU = "https://" + HOST + "/dans-le-mille/", ANCIEN = "flechettes.invalid";
    static final int PICK = 7, MICRO = 8;
    WebView web;
    Voix voix;
    ValueCallback<Uri[]> pending;
    PermissionRequest micro;
    SharedPreferences pref;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        /* tablette : l'ecran suit la rotation ; telephone : toujours droit */
        if (getResources().getConfiguration().smallestScreenWidthDp >= 580) setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_FULL_USER);
        pref = getSharedPreferences("jeu", MODE_PRIVATE);
        web = new WebView(this);
        web.setBackgroundColor(0xFF070C18);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(voix = new Voix(), "Voix");
        web.addJavascriptInterface(new Appli(), "Appli");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        setContentView(web);
        /* premier lancement apres l'ancienne version : on recupere ce qui etait range sur le telephone */
        web.loadUrl(pref.getBoolean("vu", false) ? JEU : "https://" + ANCIEN + "/ancien.html");
    }

    class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!ANCIEN.equals(u.getHost())) return null;
            try {
                String p = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
                if (p.equals("ancien.html") || p.equals("panne.html")) return new WebResourceResponse("text/html", "utf-8", getAssets().open(p));
            } catch (IOException e) { /* 404 */ }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            String h = r.getUrl().getHost();
            return !(HOST.equals(h) || ANCIEN.equals(h));
        }
        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (r.isForMainFrame() && HOST.equals(r.getUrl().getHost())) v.loadUrl("https://" + ANCIEN + "/panne.html");
        }
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    }

    class Chrome extends WebChromeClient {
        /** Micro : seulement pour la page du jeu, et seulement si le joueur l'autorise. */
        @Override public void onPermissionRequest(final PermissionRequest q) {
            boolean son = false;
            for (String x : q.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) son = true;
            if (!son || !HOST.equals(q.getOrigin().getHost())) { q.deny(); return; }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { q.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); return; }
            if (micro != null) micro.deny();
            micro = q;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MICRO);
        }
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (pending != null) pending.onReceiveValue(null);
            pending = cb;
            boolean image = false;
            for (String t : p.getAcceptTypes()) if (t.startsWith("image/")) image = true;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(image ? "image/*" : "*/*");
            try { startActivityForResult(Intent.createChooser(i, image ? "Choisir une photo" : "Choisir un fichier"), PICK); }
            catch (ActivityNotFoundException e) { pending = null; return false; }
            return true;
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] n, int[] r) {
        if (code != MICRO || micro == null) return;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) micro.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else micro.deny();
        micro = null;
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        if (req != PICK || pending == null) return;
        pending.onReceiveValue(res == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
        pending = null;
    }

    /** Ce que la page peut demander a l'appli. */
    class Appli {
        File vieux() { return new File(getFilesDir(), "ancien.json"); }
        String lire(File f) {
            try (FileInputStream i = new FileInputStream(f)) {
                ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
                while ((n = i.read(b)) > 0) o.write(b, 0, n);
                return o.toString("UTF-8");
            } catch (IOException e) { return ""; }
        }
        @JavascriptInterface public String photo(String id) {
            if (id == null || !id.matches("[A-Za-z0-9_-]{8,64}")) return "";
            File f = new File(new File(getFilesDir(), "photos"), id);
            if (!f.exists() || f.length() > 280000) return "";
            try (FileInputStream i = new FileInputStream(f)) {
                ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
                while ((n = i.read(b)) > 0) o.write(b, 0, n);
                return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
            } catch (IOException e) { return ""; }
        }
        @JavascriptInterface public void garder(String j) {
            boolean ok = true;
            if (j != null && j.length() > 0)
                try (FileOutputStream o = new FileOutputStream(vieux())) { o.write(j.getBytes("UTF-8")); } catch (IOException e) { ok = false; }
            if (ok) pref.edit().putBoolean("vu", true).commit();
            reessayer();
        }
        @JavascriptInterface public String ancien() { File f = vieux(); return f.exists() ? lire(f) : ""; }
        @JavascriptInterface public void ancienFini() { vieux().renameTo(new File(getFilesDir(), "ancien-repris.json")); }
        /** Numero de version, compare par le site a la derniere appli publiee. */
        @JavascriptInterface public int version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (PackageManager.NameNotFoundException e) { return 0; }
        }
        /** Telecharge la derniere appli avec le navigateur du telephone. Adresse fixe : la page ne peut pas en choisir une autre. */
        @JavascriptInterface public boolean majour() {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(JEU + "dans-le-mille.apk")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true; }
            catch (ActivityNotFoundException e) { return false; }
        }
        @JavascriptInterface public void reessayer() {
            runOnUiThread(new Runnable() { @Override public void run() { web.loadUrl(JEU); } });
        }
    }

    /** Annonce des scores avec la synthese vocale du telephone. */
    class Voix extends UtteranceProgressListener implements TextToSpeech.OnInitListener {
        volatile boolean ready;
        final TextToSpeech tts = new TextToSpeech(MainActivity.this, this);
        @Override public void onInit(int st) {
            if (st != TextToSpeech.SUCCESS) return;
            try {
                int r = tts.setLanguage(Locale.FRANCE);
                tts.setOnUtteranceProgressListener(this);
                ready = r >= TextToSpeech.LANG_AVAILABLE;
            } catch (RuntimeException e) { ready = false; }
        }
        @JavascriptInterface public boolean ok() { return ready; }
        @JavascriptInterface public void say(String text, String id, float volume) {
            Bundle b = new Bundle();
            b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volume);
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, b, id) != TextToSpeech.SUCCESS) { ready = false; end(id); }
        }
        @JavascriptInterface public void stop() { tts.stop(); }
        void end(final String id) {
            if (id == null || !id.matches("[0-9]{1,9}")) return;
            runOnUiThread(new Runnable() { @Override public void run() { web.evaluateJavascript("window.vxEnd&&vxEnd(" + id + ")", null); } });
        }
        @Override public void onStart(String id) {}
        @Override public void onDone(String id) { end(id); }
        @Override public void onError(String id) { end(id); }
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.appBack&&window.appBack())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); }
        });
    }
    @Override protected void onPause() { super.onPause(); voix.tts.stop(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { voix.tts.shutdown(); web.destroy(); super.onDestroy(); }
}
