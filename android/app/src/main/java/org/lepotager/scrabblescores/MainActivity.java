package org.lepotager.scrabblescores;

import android.app.Activity;
import android.content.Intent;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebChromeClient;
import android.webkit.ValueCallback;
import android.net.Uri;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.webkit.JavascriptInterface;
import android.view.ViewGroup;
import android.view.WindowInsets;

public class MainActivity extends Activity {
 private WebView web;
 private ValueCallback<Uri[]> fileCallback;
 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  web=new WebView(this);
  web.setLayoutParams(new ViewGroup.LayoutParams(-1,-1));
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setDomStorageEnabled(true);
  web.getSettings().setAllowFileAccess(false);
  web.getSettings().setAllowContentAccess(true);
  web.getSettings().setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){return true;}
   @Override public boolean shouldOverrideUrlLoading(WebView view,String url){return true;}
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params){
    if(fileCallback!=null)fileCallback.onReceiveValue(null);
    fileCallback=callback;
    Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT);pick.addCategory(Intent.CATEGORY_OPENABLE);pick.setType("text/plain");
    try{startActivityForResult(pick,501);}catch(android.content.ActivityNotFoundException e){fileCallback.onReceiveValue(null);fileCallback=null;}
    return true;
   }
  });
  web.addJavascriptInterface(new NativeShare(),"NativeShare");
  if(android.os.Build.VERSION.SDK_INT>=35)web.setOnApplyWindowInsetsListener((v,insets)->{
   android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
   v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;
  });
  setContentView(web);
  web.loadUrl("file:///android_asset/index.html");
 }
 @Override protected void onActivityResult(int request,int result,Intent data){
  super.onActivityResult(request,result,data);
  if(request==501&&fileCallback!=null){fileCallback.onReceiveValue(result==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);fileCallback=null;}
 }
 public final class NativeShare {
  @JavascriptInterface public void dictionary(String word){
   runOnUiThread(()->{
    if(word!=null&&word.matches("[A-Z]{1,15}")){
     try{
      ClipboardManager clipboard=(ClipboardManager)getSystemService(Context.CLIPBOARD_SERVICE);
      if(clipboard==null)throw new IllegalStateException("Clipboard unavailable");
      clipboard.setPrimaryClip(ClipData.newPlainText("Mot à vérifier",word));
      if(android.os.Build.VERSION.SDK_INT<33)android.widget.Toast.makeText(MainActivity.this,"Mot copié : collez-le dans le vérificateur.",android.widget.Toast.LENGTH_SHORT).show();
     }catch(RuntimeException e){android.widget.Toast.makeText(MainActivity.this,"Copie impossible : saisissez le mot sur le site.",android.widget.Toast.LENGTH_LONG).show();}
    }
    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://www.ffscrabble.fr/verificateur-de-mots/")));}
    catch(android.content.ActivityNotFoundException e){android.widget.Toast.makeText(MainActivity.this,"Aucun navigateur disponible",android.widget.Toast.LENGTH_LONG).show();}
   });
  }
  @JavascriptInterface public void donation(){
   runOnUiThread(()->{try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://revolut.me/jasumino")));}catch(android.content.ActivityNotFoundException e){android.widget.Toast.makeText(MainActivity.this,"Aucun navigateur disponible",android.widget.Toast.LENGTH_LONG).show();}});
  }
  @JavascriptInterface public void share(String text) {
   if(text==null||text.length()>100000)return;
   runOnUiThread(()->{Intent send=new Intent(Intent.ACTION_SEND);send.setType("text/plain");send.putExtra(Intent.EXTRA_TEXT,text);startActivity(Intent.createChooser(send,"Partager les résultats"));});
  }
 }
 @Override public void onBackPressed(){web.evaluateJavascript("home()",null);}
}
