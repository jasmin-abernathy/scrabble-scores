package org.lepotager.scrabblescores;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.JavascriptInterface;
import android.view.ViewGroup;
import android.view.WindowInsets;

public class MainActivity extends Activity {
 private WebView web;
 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  web=new WebView(this);
  web.setLayoutParams(new ViewGroup.LayoutParams(-1,-1));
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setDomStorageEnabled(true);
  web.getSettings().setAllowFileAccess(false);
  web.getSettings().setAllowContentAccess(false);
  web.getSettings().setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){return true;}
   @Override public boolean shouldOverrideUrlLoading(WebView view,String url){return true;}
  });
  web.addJavascriptInterface(new NativeShare(),"NativeShare");
  if(android.os.Build.VERSION.SDK_INT>=35)web.setOnApplyWindowInsetsListener((v,insets)->{
   android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
   v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;
  });
  setContentView(web);
  web.loadUrl("file:///android_asset/index.html");
 }
 public final class NativeShare {
  @JavascriptInterface public void share(String text) {
   if(text==null||text.length()>100000)return;
   runOnUiThread(()->{Intent send=new Intent(Intent.ACTION_SEND);send.setType("text/plain");send.putExtra(Intent.EXTRA_TEXT,text);startActivity(Intent.createChooser(send,"Partager les résultats"));});
  }
 }
 @Override public void onBackPressed(){web.evaluateJavascript("home()",null);}
}
