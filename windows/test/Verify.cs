using System;
using System.IO;
using System.Windows;
using System.Windows.Media;
using System.Windows.Threading;
using System.Windows.Media.Imaging;
using System.Windows.Controls;
using System.Threading;
using System.Collections.Generic;
using System.Linq;
namespace Bluz{
public class Verify{
 static void Expect(bool b,string text){if(!b)throw new Exception(text);Console.WriteLine("OK  "+text);}
 static void Shot(FrameworkElement v,int w,int h,string file){
  var box=new Border{Child=v,Background=Ui.Back(),Width=w,Height=h};
  box.Measure(new Size(w,h));box.Arrange(new Rect(0,0,w,h));box.UpdateLayout();
  var bitmap=new RenderTargetBitmap(w,h,96,96,PixelFormats.Pbgra32);
  bitmap.Render(box);var png=new PngBitmapEncoder();png.Frames.Add(BitmapFrame.Create(bitmap));
  using(var stream=File.Create("out/"+file+".png"))png.Save(stream);
  box.Child=null;
 }
 static void WindowShot(Window win,int w,int h,string name){
  var v=(FrameworkElement)win.Content;win.Content=null;Shot(v,w,h,name);win.Content=v;
 }
 [STAThread]public static int Main(string[] args){
  try{
   var dir=Path.Combine(Path.GetTempPath(),"Bluz-test-"+Guid.NewGuid().ToString("N"));
   string file=Path.Combine(dir,"widgets.json");
   var a=new Desk(file);
   if(args.Length>0&&args[0]=="--lifecycle"){
    int exit=0;
    a.Dispatcher.BeginInvoke(DispatcherPriority.ApplicationIdle,new Action(()=>{
     try{
      Expect(a.Manager.IsVisible&&a.Feed.Demo,"first run");
      var ed=new Editor(a,null);
      ed.Show();ed.UpdateLayout();
      ed.type.SelectedIndex=4;ed.search.Text="speicher";
      var lst=Find<ListBox>(ed);
      Expect(lst!=null&&lst.Items.Count==1,"search after loading");
      lst.SelectedIndex=0;
      Expect(ed.Validate()&&ed.Draft.Ids[0]=="sensor.speicher","select via UI");
      ed.type.SelectedIndex=3;ed.room.IsDropDownOpen=true;ed.UpdateLayout();ed.room.SelectedIndex=1;ed.room.IsDropDownOpen=false;
      Expect(ed.Draft.Room=="kitchen","switch room");
      ed.Close();
      a.Desktop();Expect(!a.Manager.IsVisible&&a.WindowsByTile.Count==4,"show desktop widgets");
      a.ShowHub();a.HideAll();Expect(a.Manager.IsVisible&&!a.HasVisible,"manager and tray lifecycle");
     }catch(Exception e){Console.WriteLine(e);exit=1;}finally{a.ExitLater();}
    }));
    a.Run();Expect(File.Exists(file),"settings on exit");
    File.Delete(file);Directory.Delete(dir);return exit;
   }
   a.Config=new Settings();a.Feed.DemoStart();
   var hub=a.Manager=new Hub(a);hub.Refresh();
   WindowShot(hub,870,662,"BLUZLTRONIC-Desktop");
   var dlg=new Editor(a,a.Config.Tiles[0]); WindowShot(dlg,838,664,"Editor");
   Expect(dlg.Validate()&&dlg.Draft.Ids.Length==3,"multi entity");
   dlg.Toggle("sensor.luftfeuchte");dlg.Toggle("sensor.pv_leistung");
   dlg.widthBox.Text="14";Expect(!dlg.Validate(),"minimum width");
   dlg.widthBox.Text="512";dlg.heightBox.Text="273";Expect(dlg.Validate()&&dlg.Draft.W==512,"custom size");
   dlg.search.Text="speicher";
   dlg.type.SelectedIndex=2;Expect(!dlg.Validate(),"reject extra entities");
   var blank=new Editor(a,null);WindowShot(blank,840,637,"New");
   var connect=new Connection(a);WindowShot(connect,610,560,"Connect");
   var f=new Float(a,a.Config.Tiles[0]);WindowShot(f,350,194,"Sample");
   var l=new WrapPanel();
   foreach(string type in Tile.Types){
    Tile t=Tile.New("Batterie",type,2,"ev-car","sensor.speicher");
    if(type=="Liste")t.Ids=a.Feed.States.Keys.Take(6).ToArray();
    l.Children.Add(new Face(a.Feed,t){Width=290,Height=181,Margin=new Thickness(5)});
   }
   Shot(l,900,393,"More");
   foreach(var image in Tile.Rooms.Keys)Ink.Asset(image);
   Console.WriteLine("OK  all room assets");
   var cfg=a.Config;cfg.Real.Add(dlg.Draft);cfg.Real[0].X=231;cfg.Real[0].Y=35;cfg.Server="https://example.invalid:8123";
   cfg.Secret=Settings.Protect("local-fixture-ABC",cfg.Server);
   cfg.Save(file);cfg.Save(file);var saved=Settings.Load(file);
   Expect(saved.Real[0].X==231&&saved.Real[0].W==512&&saved.Real[0].H==273&&saved.Examples.Count==4,"layout restored");
   Expect(!File.ReadAllText(file).Contains("local-fixture-ABC")&&saved.Token()=="local-fixture-ABC","DPAPI");
   Expect(Link.Origin("https://example.invalid:8123/dash/view")=="https://example.invalid:8123","dashboard URL");
   foreach(string url in new[]{"http://example.invalid","ftp://127.0.0.1","https://u:p@example.invalid", "https://example.invalid/?access_token=all"}){
    bool ok=false;try{Link.Origin(url);}catch(ArgumentException){ok=true;}Expect(ok,"invalid origin refused");}
   if(args.Length>0)Socket(args[0]);
   if(args.Length>1){
    a.ShowTiles();
    Expect(a.WindowsByTile.Count==4,"window count");
    var item=a.Config.Tiles[0];var fl=a.WindowsByTile[item];fl.Width=460;fl.Height=202;fl.UpdateLayout();
    fl.Store();a.HideTile(item);Expect(!fl.IsVisible,"hide one");
    a.HideAll();Expect(a.WindowsByTile.Count==0,"close all");
   }
   File.Delete(file);Directory.Delete(dir);
   a.Exiting=true;a.Shutdown();Console.WriteLine("PASSED");return 0;
  }catch(Exception e){Console.WriteLine(e);return 1;}
 }
 static T Find<T>(DependencyObject o) where T:DependencyObject{
  if(o==null)return null;if(o is T)return (T)o;
  for(int i=0;i<VisualTreeHelper.GetChildrenCount(o);i++){var x=Find<T>(VisualTreeHelper.GetChild(o,i));if(x!=null)return x;}return null;
 }
 static void Socket(string uri){
  var evt=new ManualResetEventSlim();var loaded=new ManualResetEventSlim();
  using(var c=new Link()){
   c.Status=s=>Console.WriteLine(s);c.Snapshot=all=>{if(all.ContainsKey("sensor.temp")&&all["sensor.temp"].Full=="22,5 °C")loaded.Set();};
   c.Change=(id,x)=>{if(id=="sensor.temp"&&x!=null&&x.Full=="23,7 °C")evt.Set();};
   c.Start(uri,"just-a-fixture");
   Expect(loaded.Wait(8000),"Home Assistant inventory");
   Expect(evt.Wait(6000),"state_changed");
  }
 }
}
}
