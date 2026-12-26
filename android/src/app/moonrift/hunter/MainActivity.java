package app.moonrift.hunter;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.IOException;
import java.util.Collections;

/** Shows the game full screen. All files ship inside the app; the internet is used only to link two players (PeerJS). */
public class MainActivity extends Activity {
  private static final String HOST = "moonrift.local";
  private WebView web;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    fastest();
    web = new WebView(this);
    if (Build.VERSION.SDK_INT >= 35) web.setRequestedFrameRate(120f);
    web.setBackgroundColor(0xff071a20);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);
    s.setAllowFileAccess(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String path = r.getUrl().getPath();
        String host = r.getUrl().getHost();
        if (host != null && host.endsWith(".peerjs.com") && "https".equals(r.getUrl().getScheme())) return null;
        if (!HOST.equals(host) || path == null) return missing();
        try {
          return new WebResourceResponse(mime(path), "utf-8", 200, "OK", Collections.<String, String>emptyMap(), getAssets().open("www" + path));
        } catch (IOException e) { return missing(); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
    });
    setContentView(web);
    web.loadUrl("https://" + HOST + "/index.html");
  }
  /** Asks for the screen's fastest refresh rate at the resolution in use (120 Hz on recent Galaxy phones). */
  private void fastest() {
    Display d = getWindowManager().getDefaultDisplay();
    Display.Mode now = d.getMode(), best = now;
    for (Display.Mode m : d.getSupportedModes())
      if (m.getPhysicalWidth() == now.getPhysicalWidth() && m.getPhysicalHeight() == now.getPhysicalHeight() && m.getRefreshRate() > best.getRefreshRate()) best = m;
    WindowManager.LayoutParams p = getWindow().getAttributes();
    p.preferredDisplayModeId = best.getModeId();
    getWindow().setAttributes(p);
  }
  /** Controller buttons go to the game only, so B does not also act as Back. */
  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if (KeyEvent.isGamepadButton(e.getKeyCode()) && e.isFromSource(InputDevice.SOURCE_GAMEPAD)) { web.dispatchKeyEvent(e); return true; }
    return super.dispatchKeyEvent(e);
  }
  private static WebResourceResponse missing() { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.<String, String>emptyMap(), new java.io.ByteArrayInputStream(new byte[0])); }
  private static String mime(String p) { return p.endsWith(".js") ? "text/javascript" : p.endsWith(".html") ? "text/html" : p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".mp3") ? "audio/mpeg" : "application/octet-stream"; }

  @Override public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (focus) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { web.evaluateJavascript("window.gameBack&&gameBack()", v -> { if (!"true".equals(v)) finish(); }); }
}
