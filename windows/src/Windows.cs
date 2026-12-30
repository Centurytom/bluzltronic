using System;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using System.Linq;
using System.Collections.Generic;
using System.Runtime.InteropServices;
namespace Bluz {
public static class Ui {
 public const string Main="FFF8F4",Soft="CCC1D5",Dim="AEA2BC",Peach="FFB397",Bg="201A2A",Panel="30283B";
 public static Brush Back(){return new LinearGradientBrush(Ink.C("312738"),Ink.C("1B1826"),60);}
 public static TextBlock T(string s,double size=14,string color=Main,bool bold=false){
  return new TextBlock{Text=s,FontSize=size,FontFamily=new FontFamily(bold?"Segoe UI Semibold":"Segoe UI"),Foreground=Ink.B(color),VerticalAlignment=VerticalAlignment.Center,TextTrimming=TextTrimming.CharacterEllipsis};
 }
 public static TextBlock Hint(string s){var t=T(s,13,Soft);t.TextWrapping=TextWrapping.Wrap;t.LineHeight=19;return t;}
 public static StackPanel Row(){return new StackPanel{Orientation=Orientation.Horizontal,VerticalAlignment=VerticalAlignment.Center};}
 public static Border PanelBox(UIElement child,double radius=16,string color=Panel){
  return new Border{Child=child,CornerRadius=new CornerRadius(radius),Background=Ink.B(color),BorderBrush=Ink.Tint("FFFFFF",27),BorderThickness=new Thickness(1)};
 }
 public static Button Btn(string label,Action action,bool primary=false,bool small=false){
  var b=new Button{Content=label,FontFamily=new FontFamily("Segoe UI Semibold"),FontSize=small?13:14,Foreground=Ink.B(primary?"301C2A":Main),Background=Ink.B(primary?Peach:"473D52"),MinHeight=small?32:40,Cursor=Cursors.Hand,Padding=new Thickness(small?11:17,5,small?11:17,6),VerticalAlignment=VerticalAlignment.Center};
  var bd=new FrameworkElementFactory(typeof(Border));bd.SetValue(Border.CornerRadiusProperty,new CornerRadius(small?10:13));
  bd.SetValue(Border.BackgroundProperty,new TemplateBindingExtension(Control.BackgroundProperty));
  bd.SetValue(Border.PaddingProperty,new TemplateBindingExtension(Control.PaddingProperty));
  var cp=new FrameworkElementFactory(typeof(ContentPresenter));cp.SetValue(FrameworkElement.HorizontalAlignmentProperty,HorizontalAlignment.Center);cp.SetValue(FrameworkElement.VerticalAlignmentProperty,VerticalAlignment.Center);
  bd.AppendChild(cp);
  var temp=new ControlTemplate(typeof(Button)){VisualTree=bd};
  foreach(var pair in new[]{new {Prop=Button.IsMouseOverProperty,Val=true,Alpha=.83},new {Prop=Button.IsPressedProperty,Val=true,Alpha=.66},new {Prop=Button.IsEnabledProperty,Val=false,Alpha=.43}}){
   var tr=new Trigger{Property=pair.Prop,Value=pair.Val};tr.Setters.Add(new Setter(UIElement.OpacityProperty,pair.Alpha));temp.Triggers.Add(tr);
  }
  b.Template=temp;b.Click+=(o,e)=>{e.Handled=true;action();};return b;
 }
 public static Button Dots(Action act){
  var b=Btn("•••",act,false,true);b.Width=32;b.Height=32;b.FontSize=10;b.Padding=new Thickness(0);b.ToolTip="Widget-Optionen";b.Background=Ink.Tint("FFFFFF",19);
  b.HorizontalAlignment=HorizontalAlignment.Right;b.VerticalAlignment=VerticalAlignment.Top;b.Margin=new Thickness(0,12,12,0);
  System.Windows.Automation.AutomationProperties.SetName(b,"Widget-Optionen");
  return b;
 }
 public static T Put<T>(Panel parent,T item,double above=0,double left=0) where T:FrameworkElement {
  item.Margin=new Thickness(left,above,0,0);parent.Children.Add(item);return item;
 }
 public static T Docked<T>(DockPanel p,T el,Dock side=Dock.Top) where T:FrameworkElement{DockPanel.SetDock(el,side);p.Children.Add(el);return el;}
 public static TextBox Field(string text){
  var t=new TextBox{Text=text,Height=37,FontSize=14,Padding=new Thickness(10,4,8,4),Background=Ink.B("211C2C"),Foreground=Ink.B(Main),CaretBrush=Ink.B(Peach),BorderBrush=Ink.B("62546F"),VerticalContentAlignment=VerticalAlignment.Center};
  return t;
 }
 public static ComboBox Choice(IEnumerable<string> names,int index){
  var c=new ComboBox{FontSize=14,Height=36,VerticalContentAlignment=VerticalAlignment.Center,Padding=new Thickness(8,3,7,3),ItemsSource=names.ToArray(),SelectedIndex=index};
  return c;
 }
 public static CheckBox Check(string s,bool value){
  return new CheckBox{Content=s,Foreground=Ink.B(Main),IsChecked=value,FontSize=14,VerticalContentAlignment=VerticalAlignment.Center,Cursor=Cursors.Hand};
 }
 public static FrameworkElement Brand(){
  var row=Row();row.Children.Add(new Image{Source=Ink.Asset("brand"),Width=50,Height=50,Margin=new Thickness(-5,0,0,0)});
  var word=Put(row,new StackPanel{VerticalAlignment=VerticalAlignment.Center},0,7);
  Put(word,T("BLUZLTRONIC",17,Main,true));
  Put(word,T("your smarter home",11.5,"EBBCAD"),-1);
  return row;
 }
 [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd,int attr,ref int value,int length);
 public static void SetWindow(Window x,string title,double width,double height,Window owner=null){
  x.Title=title;x.Background=Back();x.Foreground=Ink.B(Main);x.FontFamily=new FontFamily("Segoe UI");x.FontSize=14;
  x.SizeToContent=SizeToContent.Manual;x.Width=Math.Min(width,SystemParameters.WorkArea.Width-10);x.Height=Math.Min(height,SystemParameters.WorkArea.Height-10);x.MinWidth=Math.Min(620,x.Width);x.MinHeight=Math.Min(470,x.Height);
  x.WindowStartupLocation=WindowStartupLocation.CenterScreen;
  if(owner!=null&&owner.IsVisible){x.Owner=owner;x.WindowStartupLocation=WindowStartupLocation.CenterOwner;x.ShowInTaskbar=false;}
  x.SourceInitialized+=delegate{int yes=1;DwmSetWindowAttribute(new WindowInteropHelper(x).Handle,20,ref yes,4);};
  x.UseLayoutRounding=true;
  if(owner!=null&&Application.Current.Windows.OfType<Float>().Any(w=>w.IsVisible&&w.Topmost))x.Topmost=true;
  if(owner!=null)x.PreviewKeyDown+=(s,e)=>{if(e.Key==Key.Escape)x.Close();};
 }
 public static void Label(Panel p,string text,double space=12){
  var t=Put(p,T(text,13,Soft,true),space);t.Margin=new Thickness(0,space,0,6);
 }
 public static ScrollViewer Scroll(FrameworkElement content){
  return new ScrollViewer{Content=content,VerticalScrollBarVisibility=ScrollBarVisibility.Auto,HorizontalScrollBarVisibility=ScrollBarVisibility.Disabled,CanContentScroll=false};
 }
}
public class Float:Window {
 public Tile Spec;
 public Face Picture;
 readonly Desk app;
 bool placing=true;
 Thumb grip;
 Border frame;
 public Float(Desk desk,Tile t){
  app=desk;Spec=t;
  WindowStyle=WindowStyle.None;AllowsTransparency=true;Background=Brushes.Transparent;ShowInTaskbar=false;ResizeMode=ResizeMode.NoResize;ShowActivated=false;UseLayoutRounding=true;
  MinWidth=210;MinHeight=t.Type=="Liste"?Math.Max(120,t.Ids.Length*23+60):120;MaxWidth=1800;MaxHeight=1200;
  var grid=new Grid();
  Picture=new Face(app.Feed,t);
  grid.Children.Add(Picture);
  Button dots=null;dots=Ui.Dots(()=>app.Options(t,dots));grid.Children.Add(dots);
  grip=new Thumb{HorizontalAlignment=HorizontalAlignment.Right,VerticalAlignment=VerticalAlignment.Bottom,Width=29,Height=28,Cursor=Cursors.SizeNWSE};
  var g=new FrameworkElementFactory(typeof(TextBlock));
  g.SetValue(TextBlock.TextProperty,"◢");g.SetValue(TextBlock.TextAlignmentProperty,TextAlignment.Center);g.SetValue(TextBlock.ForegroundProperty,Ink.B("BBAEC3"));g.SetValue(TextBlock.FontSizeProperty,13.0);g.SetValue(TextBlock.BackgroundProperty,Brushes.Transparent);
  grip.Template=new ControlTemplate(typeof(Thumb)){VisualTree=g};grip.ToolTip="Größe verändern";
  grip.DragDelta+=(s,e)=>{if(!Spec.Locked){Width=Math.Min(MaxWidth,Math.Max(MinWidth,ActualWidth+e.HorizontalChange));Height=Math.Min(MaxHeight,Math.Max(MinHeight,ActualHeight+e.VerticalChange));}};
  grip.DragCompleted+=delegate{Store();app.RefreshHub();};
  grid.Children.Add(grip);
  frame=new Border{Child=grid,Background=Brushes.Transparent,CornerRadius=new CornerRadius(20)};
  Content=frame;
  Picture.MouseLeftButtonDown+=(s,e)=>{
   if(e.ClickCount==2){app.Edit(t);return;}
   if(Spec.Locked||e.LeftButton!=MouseButtonState.Pressed)return;
   try{DragMove();}catch(InvalidOperationException){}Store();
  };
  MouseRightButtonUp+=(s,e)=>{app.Options(t,dots);e.Handled=true;};
  KeyDown+=(s,e)=>{if(e.Key==Key.Enter)app.Edit(Spec);};
  Closing+=(s,e)=>{if(!app.Exiting&&!app.Removing){e.Cancel=true;app.HideTile(t);}};
  Apply();
 }
 public void Apply(){
  placing=true;
  Title=Spec.Title.Length>0?Spec.Title:Spec.Ids[0];
  Topmost=Spec.Top;Width=Spec.W;Height=Spec.H;
  Left=Spec.X;Top=Spec.Y;
  grip.Visibility=Spec.Locked?Visibility.Collapsed:Visibility.Visible;
  Picture.Cursor=Spec.Locked?Cursors.Arrow:Cursors.SizeAll;
  Picture.ToolTip=String.Join("\n",Spec.Ids.Select(id=>{var s=app.Feed.Get(id);return s.Name+"   "+s.Full;}));
  Picture.InvalidateVisual();placing=false;
 }
 public void Store(){
  if(placing||!IsVisible)return;
  Spec.W=ActualWidth;Spec.H=ActualHeight;Spec.X=Left;Spec.Y=Top;
  app.Save();
 }
}
public class Hub:Window {
 public Desk App;
 public TextBlock StatusText;
 public TextBlock Count;
 public Button Connect;
 public UniformGrid Cards;
 public DockPanel Body;
 public Hub(Desk a){
  App=a;
  Ui.SetWindow(this,"BLUZLTRONIC  ·  Desktop",884,700);
  Body=new DockPanel{Margin=new Thickness(27,18,27,19)};
  var top=Ui.Docked(Body,new DockPanel());
  var actions=Ui.Docked(top,Ui.Row(),Dock.Right);
  StatusText=Ui.Put(actions,Ui.T("",13,Ui.Soft,true));
  Connect=Ui.Put(actions,Ui.Btn("Home Assistant verbinden",a.Connect,false,true),0,16);
  top.Children.Add(Ui.Brand());
  var foot=Ui.Docked(Body,new DockPanel{Margin=new Thickness(0,12,0,0)},Dock.Bottom);
  var right=Ui.Docked(foot,Ui.Row(),Dock.Right);
  Ui.Put(right,Ui.Btn("Anordnen",a.Arrange,false,true));
  Ui.Put(right,Ui.Btn("Desktop anzeigen   ↗",a.Desktop,true),0,10);
  var more=Ui.Docked(foot,Ui.Btn("•••",()=>a.More(foot),false,true),Dock.Left);more.ToolTip="App-Menü";
  var tip=Ui.T("Karte zum Bearbeiten auswählen",13,Ui.Dim);tip.Margin=new Thickness(12,0,5,0);foot.Children.Add(tip);
  var head=Ui.Docked(Body,new DockPanel{Margin=new Thickness(0,21,0,13)});
  Ui.Docked(head,Ui.Btn("＋  Widget hinzufügen",()=>a.Edit(null),true),Dock.Right);
  var title=new StackPanel();
  title.Children.Add(Ui.T("Meine Widgets",29,Ui.Main,true));
  Count=Ui.Put(title,Ui.T("",13,Ui.Soft),3);head.Children.Add(title);
  Cards=new UniformGrid{Columns=2,VerticalAlignment=VerticalAlignment.Top};
  var pane=Ui.Scroll(Cards);pane.Margin=new Thickness(-7,0,-7,0);Body.Children.Add(pane);Content=Body;
  SizeChanged+=delegate{Cards.Columns=ActualWidth>=1200?3:ActualWidth<708?1:2;};
  Closing+=(s,e)=>{if(!a.Exiting){e.Cancel=true;if(a.HasVisible)a.Desktop();else a.ExitLater();}};
 }
 public void Status(){
  var f=App.Feed;StatusText.Text="●   "+(f.Demo?"Demomodus":f.Status);
  StatusText.Foreground=Ink.B(f.Demo?"FFCF94":f.Online?"89E3BD":"FFA8A4");
  Connect.Content=f.Demo?"Home Assistant verbinden":"Verbindung";
  Count.Text=f.Demo?"Beispieldaten   ·   Verbinde Home Assistant für eigene Entitäten.":App.Config.Tiles.Count+" Widgets   ·   "+f.States.Count+" Entitäten";
 }
 public void Refresh(){
  Status();Cards.Children.Clear();
  foreach(var item in App.Config.Tiles){
   var t=item;var area=new Grid{Margin=new Thickness(7),Height=192};
   var face=new Face(App.Feed,t){Preview=true,Cursor=Cursors.Hand,Opacity=t.Hidden?.58:1,Focusable=true};
   face.MouseLeftButtonUp+=(s,e)=>{e.Handled=true;App.Edit(t);};
   face.KeyDown+=(s,e)=>{if(e.Key==Key.Enter||e.Key==Key.Space)App.Edit(t);};
   face.ToolTip=(t.Hidden?"Ausgeblendet · ":"")+t.W.ToString("0")+" × "+t.H.ToString("0")+"   ·   "+t.Type;
   area.Children.Add(face);Button dots=null;dots=Ui.Dots(()=>App.Options(t,dots));area.Children.Add(dots);
   face.MouseRightButtonUp+=(s,e)=>App.Options(t,dots);
   if(t.Hidden){var note=Ui.PanelBox(Ui.T("Ausgeblendet",12),9,"493A51");note.Padding=new Thickness(9,4,9,4);note.HorizontalAlignment=HorizontalAlignment.Right;note.VerticalAlignment=VerticalAlignment.Bottom;note.Margin=new Thickness(10);area.Children.Add(note);}
   Cards.Children.Add(area);
  }
  if(Cards.Children.Count==0){
   var start=new StackPanel{VerticalAlignment=VerticalAlignment.Center,Margin=new Thickness(22)};
   Ui.Put(start,Ui.T("Dein erstes Widget",21,Ui.Main,true));
   Ui.Put(start,Ui.Hint("Wähle die Anzeige und die Entitäten, die du auf dem Desktop sehen möchtest."),9);
   Ui.Put(start,Ui.Btn("Widget erstellen",()=>App.Edit(null),true),18);
   var panel=Ui.PanelBox(start);panel.Margin=new Thickness(7);panel.Height=210;Cards.Children.Add(panel);
  }
 }
 public void UpdateValues(){
  Status();foreach(var el in Cards.Children.OfType<Grid>())el.Children[0].InvalidateVisual();
 }
}
}
