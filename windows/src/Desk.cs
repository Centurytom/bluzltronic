using System;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Windows.Interop;
using System.Windows.Threading;
using Forms=System.Windows.Forms;
namespace Bluz {
public class Connection:Window {
 public string Server,Token;
 public bool Remember;
 public string ActionName;
 readonly Settings config;
 TextBox url;
 PasswordBox token;
 CheckBox remember;
 TextBlock error;
 public Connection(Desk owner){
  config=owner.Config;Ui.SetWindow(this,"Home Assistant verbinden",624,607,owner.Manager);
  var body=new StackPanel{Margin=new Thickness(30,22,30,22)};
  Content=Ui.Scroll(body);body.Children.Add(Ui.Brand());
  Ui.Put(body,Ui.T("Home Assistant verbinden",24,Ui.Main,true),15);
  Ui.Put(body,Ui.Hint("Verwendet die Zustände deiner Entitäten für die Anzeige. Du kannst die Serveradresse oder eine Dashboard-Adresse einfügen."),8);
  Ui.Label(body,"Serveradresse",18);
  url=Ui.Put(body,Ui.Field(config.Server));url.ToolTip="https://mein-haus.example:8123";
  Ui.Put(body,Ui.T("Beispiel   https://mein-haus.example:8123",12,Ui.Dim),5);
  Ui.Label(body,"Langlebiges Zugriffstoken");
  token=Ui.Put(body,new PasswordBox{FontSize=15,Height=38,Background=Ink.B("211C2C"),Foreground=Ink.B(Ui.Main),BorderBrush=Ink.B("62546F"),Padding=new Thickness(10,6,9,4),VerticalContentAlignment=VerticalAlignment.Center});
  bool saved=!String.IsNullOrEmpty(config.Secret);
  Ui.Put(body,Ui.Hint(saved?"Leer lassen, um das gespeicherte Token für diesen Server zu verwenden.":"In Home Assistant unter Profil → Sicherheit ein Token erstellen. Verwende möglichst ein eigenes Konto mit eingeschränkten Rechten."),6);
  remember=Ui.Put(body,Ui.Check("Token für dieses Windows-Konto geschützt speichern",saved),14);
  error=Ui.Put(body,Ui.Hint(""),6);error.Foreground=Ink.B("FFAB95");
  var row=Ui.Row();row.HorizontalAlignment=HorizontalAlignment.Right;Ui.Put(body,row,10);
  if(!config.Demo)Ui.Put(row,Ui.Btn("Demo",()=>{ActionName="demo";DialogResult=true;},false,true));
  if(!String.IsNullOrEmpty(config.Server))Ui.Put(row,Ui.Btn("Zugang entfernen",Forget,false,true),0,8);
  Ui.Put(row,Ui.Btn("Abbrechen",Close,false,true),0,8);
  Ui.Put(row,Ui.Btn("Verbinden",Go,true),0,8);
  token.KeyDown+=(s,e)=>{if(e.Key==System.Windows.Input.Key.Enter)Go();};
 }
 void Forget(){
  if(MessageBox.Show(this,"Gespeicherten Server und Token von diesem PC entfernen? Die Widget-Auswahl bleibt erhalten.","Zugang entfernen",MessageBoxButton.YesNo,MessageBoxImage.Question)==MessageBoxResult.Yes){
   ActionName="forget"; DialogResult=true;
  }
 }
 void Go(){
  try{Server=Link.Origin(url.Text);}catch(ArgumentException ex){error.Text=ex.Message;return;}
  Token=token.Password.Trim();Remember=remember.IsChecked==true;
  if(Token==""&&Server==config.Server){
   try{Token=config.Token();}catch{error.Text="Bitte gib das Zugriffstoken erneut ein.";return;}
  }
  if(String.IsNullOrEmpty(Token)||Token.Any(Char.IsWhiteSpace)){error.Text="Gib ein gültiges Token ohne Leerzeichen ein.";return;}
  if(Server.StartsWith("http://")&&MessageBox.Show(this,"Über HTTP wird dein Token unverschlüsselt an "+Server+" übertragen. Nutze dies nur im vertrauenswürdigen Heimnetz. Fortfahren?","Unverschlüsselte Verbindung",MessageBoxButton.YesNo,MessageBoxImage.Warning,MessageBoxResult.No)!=MessageBoxResult.Yes)return;
  ActionName="connect";DialogResult=true;
 }
}
public class Desk:Application {
 public Settings Config;
 public Feed Feed=new Feed();
 public Hub Manager;
 public readonly Dictionary<Tile,Float> WindowsByTile=new Dictionary<Tile,Float>();
 public bool Exiting,Removing;
 bool desktopActive,saveError;
 Link link;
 Forms.NotifyIcon tray;
 DispatcherTimer demoTimer,persist;
 readonly string file;
 public bool HasVisible{get{return WindowsByTile.Values.Any(w=>w.IsVisible);}}
 [STAThread] public static void Main(){
  bool isNew;
  using(var gate=new Mutex(true,@"Local\BLUZLTRONIC.Widgets.01",out isNew)){
   if(!isNew){
    try{using(var h=EventWaitHandle.OpenExisting(@"Local\BLUZLTRONIC.Open.01"))h.Set();}catch(WaitHandleCannotBeOpenedException){}
    return;
   }
   using(var signal=new EventWaitHandle(false,EventResetMode.AutoReset,@"Local\BLUZLTRONIC.Open.01")){
    var app=new Desk(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"BLUZLTRONIC","Desktop","widgets.json"));
    var reg=ThreadPool.RegisterWaitForSingleObject(signal,(state,timeout)=>app.Dispatcher.BeginInvoke(new Action(app.ShowHub)),null,Timeout.Infinite,false);
    try{app.Run();}finally{reg.Unregister(null);app.Cleanup();}
   }
  }
 }
 public Desk(string path){
  using(var s=System.Reflection.Assembly.GetExecutingAssembly().GetManifestResourceStream("theme.xaml"))
   Resources.MergedDictionaries.Add((ResourceDictionary)System.Windows.Markup.XamlReader.Load(s));
  file=path;ShutdownMode=ShutdownMode.OnExplicitShutdown;
  persist=new DispatcherTimer{Interval=TimeSpan.FromMilliseconds(280)};persist.Tick+=delegate{persist.Stop();Commit();};
  demoTimer=new DispatcherTimer{Interval=TimeSpan.FromSeconds(7)};
  demoTimer.Tick+=delegate{
   if(!Config.Demo)return;
   Feed.States=State.Samples(++Feed.Tick);
   foreach(var e in Feed.States.Values)if(e.Number.HasValue)Feed.Remember(e);
   Update();
  };
 }
 protected override void OnStartup(StartupEventArgs args){
  base.OnStartup(args);
  try{Config=Settings.Load(file);}
  catch{
   MessageBox.Show("Die gespeicherte Konfiguration konnte nicht gelesen werden. Sie bleibt unverändert.\n"+file,"BLUZLTRONIC",MessageBoxButton.OK,MessageBoxImage.Warning);
   Shutdown();return;
  }
  if(Config.Demo)Feed.DemoStart();
  else{Feed.Demo=false;Feed.Status="Anmeldung erforderlich";}
  Manager=new Hub(this);MainWindow=Manager;Manager.Refresh();
  Tray();Manager.Show();
  if(Config.Demo)demoTimer.Start();
  else{
   string key="";try{key=Config.Token();}catch{Feed.Status="Token erneut eingeben";Manager.Status();}
   if(key!="")StartLink(Config.Server,key);
   else Dispatcher.BeginInvoke(new Action(Connect));
  }
  if(File.Exists(file)&&Config.Tiles.Count>0&&(Config.Demo||!String.IsNullOrEmpty(Config.Secret)))ShowTiles();
 }
 void Tray(){
  var m=new Forms.ContextMenuStrip();
  m.Items.Add("Widgets verwalten",null,(s,e)=>ShowHub());m.Items.Add("Desktop anzeigen",null,(s,e)=>Desktop());
  m.Items.Add("Widgets ausblenden",null,(s,e)=>{ShowHub();HideAll();});
  m.Items.Add("Beenden",null,(s,e)=>ExitLater());
  tray=new Forms.NotifyIcon{Text="BLUZLTRONIC Desktop",Icon=System.Drawing.Icon.ExtractAssociatedIcon(System.Diagnostics.Process.GetCurrentProcess().MainModule.FileName),ContextMenuStrip=m,Visible=true};
  tray.DoubleClick+=(s,e)=>ShowHub();
 }
 public void Save(){persist.Stop();persist.Start();}
 public void Commit(){
  try{Config.Save(file);saveError=false;}
  catch(Exception){
   if(!saveError){saveError=true;MessageBox.Show("Die Einstellungen konnten nicht gespeichert werden.\n"+file,"BLUZLTRONIC");}
  }
 }
 void Cleanup(){
  if(tray!=null){tray.Visible=false;tray.Dispose();tray=null;}
  if(link!=null){link.Dispose();link=null;}
 }
 public void ExitLater(){Dispatcher.BeginInvoke(new Action(()=>{if(Exiting)return;Exiting=true;Commit();Cleanup();Shutdown();}));}
 protected override void OnSessionEnding(SessionEndingCancelEventArgs e){Exiting=true;if(Config!=null)Commit();base.OnSessionEnding(e);}
 public void ShowHub(){
  if(Manager==null||Exiting)return;
  if(!Manager.IsVisible)Manager.Show();
  if(Manager.WindowState==WindowState.Minimized)Manager.WindowState=WindowState.Normal;
  Manager.Activate();Manager.Refresh();
 }
 void Update(){
  if(Manager!=null)Manager.UpdateValues();
  foreach(var pair in WindowsByTile){
   var f=pair.Value;f.Picture.InvalidateVisual();
   f.Picture.ToolTip=String.Join("\n",pair.Key.Ids.Select(id=>{var s=Feed.Get(id);return s.Name+"   "+s.Full;}));
  }
 }
 void Deliver(Link source,Action action){
  if(Dispatcher.HasShutdownStarted)return;
  Dispatcher.BeginInvoke(new Action(()=>{if(!Exiting&&source==link)action();}));
 }
 void StopLink(){var l=link;link=null;if(l!=null)l.Dispose();}
 void StartLink(string origin,string token){
  StopLink();
  var current=new Link();link=current;
  current.Status=msg=>Deliver(current,()=>{Feed.Status=msg;Feed.Online=false;Update();});
  current.Snapshot=all=>Deliver(current,()=>{
   Feed.States=all;Feed.Status="Verbunden";Feed.Online=true;
   foreach(var id in Config.Real.Where(t=>t.Type=="Verlauf").SelectMany(t=>t.Ids).Distinct())Feed.Remember(Feed.Get(id));
   Update();
  });
  current.Change=(id,e)=>Deliver(current,()=>{
   if(e!=null)Feed.States[id]=e;else Feed.States.Remove(id);
   if(Config.Real.Any(t=>t.Ids.Contains(id))){
    if(e!=null)Feed.Remember(e);
    Update();
   }
  });
  current.Start(origin,token);
 }
 public void Connect(){
  var dialog=new Connection(this);if(dialog.ShowDialog()!=true)return;
  string secret="";
  if(dialog.ActionName=="connect"&&dialog.Remember){
   try{secret=Settings.Protect(dialog.Token,dialog.Server);}
   catch{MessageBox.Show("Windows konnte das Token nicht schützen. Deaktiviere die Speicherung und versuche es erneut.","BLUZLTRONIC");return;}
  }
  StopLink();HideAll();demoTimer.Stop();
  Feed=new Feed();
  if(dialog.ActionName!="connect"){
   if(dialog.ActionName=="forget"){Config.Server="";Config.Secret="";}
   Config.Demo=true;Feed.DemoStart();demoTimer.Start();
  }else{
   Config.Server=dialog.Server;Config.Secret=secret;Config.Demo=false;
   Feed.Demo=false;Feed.Status="Verbinde …";StartLink(Config.Server,dialog.Token);
  }
  Commit();Manager.Refresh();
  if(!Config.Demo&&Config.Real.Count>0)ShowTiles();
 }
 public void RefreshHub(){if(Manager!=null)Manager.Refresh();}
 void Place(Tile t,int index,bool force=false){
  var area=SystemParameters.WorkArea;
  var virtualDesk=new Rect(SystemParameters.VirtualScreenLeft,SystemParameters.VirtualScreenTop,SystemParameters.VirtualScreenWidth,SystemParameters.VirtualScreenHeight);
  if(!force&&virtualDesk.Contains(new Point(t.X+40,t.Y+26))&&virtualDesk.Contains(new Point(t.X+t.W-20,t.Y+40)))return;
  t.W=Math.Min(area.Width-20,t.W);t.H=Math.Min(area.Height-20,t.H);
  int cols=Math.Max(1,(int)((area.Width-16)/(t.W+14)));int rows=Math.Max(1,(int)((area.Height-16)/(t.H+14)));
  t.X=area.Right-t.W-16-(index%cols)*(t.W+14);t.Y=area.Top+16+((index/cols)%rows)*(t.H+14);
 }
 void AddFloat(Tile t){
  if(t.Hidden)return;
  Place(t,Config.Tiles.IndexOf(t));
  Float f;
  if(!WindowsByTile.TryGetValue(t,out f)){
   f=new Float(this,t);WindowsByTile[t]=f;
  }
  if(!f.IsVisible)f.Show();
  if(f.WindowState==WindowState.Minimized)f.WindowState=WindowState.Normal;
 }
 public void ShowTiles(){
  desktopActive=true;foreach(var t in Config.Tiles)AddFloat(t);Save();
 }
 public void Desktop(){
  if(Config.Tiles.Count==0){ShowHub();Edit(null);return;}
  if(Config.Tiles.All(t=>t.Hidden))foreach(var t in Config.Tiles)t.Hidden=false;
  ShowTiles();Manager.Hide();
  foreach(var f in WindowsByTile.Values)if(f.IsVisible)f.Activate();
 }
 void RemoveWindow(Tile t){
  Float f;if(WindowsByTile.TryGetValue(t,out f)){
   Removing=true;f.Close();Removing=false;WindowsByTile.Remove(t);
  }
 }
 public void HideAll(){foreach(var t in WindowsByTile.Keys.ToArray())RemoveWindow(t);desktopActive=false;}
 public void Arrange(){
  int i=0;double x=0,y=0,tall=0;
  var area=SystemParameters.WorkArea;
  foreach(var t in Config.Tiles.Where(z=>!z.Hidden)){
   t.W=Math.Min(t.W,area.Width-32);t.H=Math.Min(t.H,area.Height-32);
   if(x+t.W>area.Width-32){x=0;y+=tall+13;tall=0;}
   if(y+t.H>area.Height-32){x=0;y=0;tall=0;i++;}
   t.X=area.Right-16-t.W-x-i*4;t.Y=area.Top+16+y+i*4;x+=t.W+13;tall=Math.Max(tall,t.H);
   if(WindowsByTile.ContainsKey(t))WindowsByTile[t].Apply();
  }
  Save();if(Config.Tiles.Any(z=>!z.Hidden))Desktop();
 }
 public void HideTile(Tile t){
  t.Hidden=true;if(WindowsByTile.ContainsKey(t))WindowsByTile[t].Hide();
  Save();Manager.Refresh();if(!HasVisible)ShowHub();
 }
 public void Edit(Tile t){
  if(t==null&&!Config.Demo&&Feed.States.Count==0){
   MessageBox.Show("Verbinde zuerst Home Assistant und warte, bis die Entitäten verfügbar sind.","BLUZLTRONIC");return;
  }
  bool top=t!=null&&WindowsByTile.ContainsKey(t)&&WindowsByTile[t].Topmost;
  if(top)WindowsByTile[t].Topmost=false;
  var dlg=new Editor(this,t);
  if(dlg.ShowDialog()!=true){if(top)WindowsByTile[t].Topmost=true;return;}
  var n=dlg.Draft;
  if(t!=null){
   int i=Config.Tiles.IndexOf(t);RemoveWindow(t);Config.Tiles[i]=n;
  }else Config.Tiles.Add(n);
  if(n.Type=="Verlauf"&&!Feed.History.ContainsKey(n.Ids[0]))Feed.Remember(Feed.Get(n.Ids[0]));
  if(desktopActive)AddFloat(n);
  Save();Manager.Refresh();
 }
 static void Item(ContextMenu menu,string label,Action act){var o=new MenuItem{Header=label};o.Click+=(s,e)=>act();menu.Items.Add(o);}
 public void Options(Tile t,FrameworkElement button){
  var m=new ContextMenu{PlacementTarget=button,Placement=System.Windows.Controls.Primitives.PlacementMode.Bottom};
  Item(m,"Bearbeiten …",()=>Edit(t));
  Item(m,t.Hidden?"Einblenden":"Ausblenden",()=>{if(t.Hidden){t.Hidden=false;AddFloat(t);desktopActive=true;Manager.Refresh();Save();}else HideTile(t);});
  Item(m,t.Locked?"Position und Größe freigeben":"Position und Größe sperren",()=>{t.Locked=!t.Locked;if(WindowsByTile.ContainsKey(t))WindowsByTile[t].Apply();Save();});
  Item(m,t.Top?"Vordergrund lösen":"Immer im Vordergrund",()=>{t.Top=!t.Top;if(WindowsByTile.ContainsKey(t))WindowsByTile[t].Apply();Save();});
  Item(m,"Duplizieren",()=>{var c=t.Copy();c.X+=28;c.Y+=28;c.Hidden=false;Config.Tiles.Add(c);if(desktopActive)AddFloat(c);Save();Manager.Refresh();});
  Item(m,"Entfernen …",()=>{
   if(MessageBox.Show("Dieses Widget entfernen?","BLUZLTRONIC",MessageBoxButton.YesNo,MessageBoxImage.Question)==MessageBoxResult.Yes){
    RemoveWindow(t);Config.Tiles.Remove(t);Save();Manager.Refresh();if(!HasVisible)ShowHub();
   }
  });
  m.Items.Add(new Separator());Item(m,"Widgets verwalten",ShowHub);m.IsOpen=true;
 }
 public void More(FrameworkElement b){
  var menu=new ContextMenu{PlacementTarget=b,Placement=System.Windows.Controls.Primitives.PlacementMode.MousePoint};
  Item(menu,"Desktop-Widgets ausblenden",HideAll);Item(menu,"Alle einblenden",()=>{foreach(var t in Config.Tiles)t.Hidden=false;Manager.Refresh();Desktop();});
  if(Config.Demo)Item(menu,"Beispiele wiederherstellen",()=>{if(MessageBox.Show("Aktuelle Demo-Widgets durch die vier Beispiele ersetzen?","BLUZLTRONIC",MessageBoxButton.YesNo)==MessageBoxResult.Yes){HideAll();Config.Examples=Tile.Examples();Manager.Refresh();Save();}});
  Item(menu,"Beenden",ExitLater);menu.IsOpen=true;
 }
}
}
