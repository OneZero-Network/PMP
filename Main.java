package in.fieldwork.quest2030;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
public class Main extends Activity {
 WebView web;
 String pending;
 public void onCreate(Bundle b){
  super.onCreate(b);
  getWindow().setStatusBarColor(0xff103d36);
  getWindow().setNavigationBarColor(0xff103d36);
  web=new WebView(this); setContentView(web);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r){return true;}
  });
  web.setWebChromeClient(new WebChromeClient());
  web.addJavascriptInterface(new Backup(),"Archive");
  web.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){
  web.evaluateJavascript("window.goBack && goBack()",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))finish();}});
 }
 public class Backup {
  @JavascriptInterface public void write(final String data){
   runOnUiThread(new Runnable(){public void run(){pending=data;choose(Intent.ACTION_CREATE_DOCUMENT,1);}});
  }
  @JavascriptInterface public void read(){runOnUiThread(new Runnable(){public void run(){choose(Intent.ACTION_OPEN_DOCUMENT,2);}});}
 }
 void choose(String a,int id){
  Intent i=new Intent(a).setType("application/json").addCategory(Intent.CATEGORY_OPENABLE);
  if(id==1)i.putExtra(Intent.EXTRA_TITLE,"Fieldwork2030.json");
  try{startActivityForResult(i,id);}catch(Exception e){notice("No document picker available");}
 }
 void notice(String msg){Toast.makeText(this,msg,Toast.LENGTH_LONG).show();}
 protected void onActivityResult(int id,int result,Intent data){
  super.onActivityResult(id,result,data);
  if(result!=RESULT_OK||data==null){pending=null;return;}
  try{
   if(id==1){
    if(pending==null)throw new IOException();
    try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){out.write(pending.getBytes("UTF-8"));}
    notice("Backup saved");
   }else if(id==2){
    try(InputStream in=getContentResolver().openInputStream(data.getData())){
     ByteArrayOutputStream bytes=new ByteArrayOutputStream();
     byte[] buf=new byte[8192];int n;
     while((n=in.read(buf))!=-1){bytes.write(buf,0,n);if(bytes.size()>5000000)throw new IOException();}
     String encoded=android.util.Base64.encodeToString(bytes.toByteArray(),android.util.Base64.NO_WRAP);
     web.evaluateJavascript("restore64('"+encoded+"')",null);
    }
   }
  }catch(Exception e){notice("Unable to process backup");}finally{pending=null;}
 }
}
