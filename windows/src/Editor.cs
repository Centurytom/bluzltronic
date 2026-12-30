using System;
using System.Collections.Generic;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using System.Globalization;
namespace Bluz {
public class Editor:Window {
 readonly Desk app;
 public Tile Draft;
 readonly List<string> ids;
 public TextBox title,search,widthBox,heightBox,low,high;
 public ComboBox type,room;
 public Face preview;
 TextBlock count,message;
 ListBox candidates;
 StackPanel selected;
 StackPanel motif,scale;
 CheckBox pin,locked;
 bool updating;
 List<State> all;
 Border[] colors;
 public Editor(Desk a,Tile original){
  app=a;Draft=original==null?new Tile():original.Copy();ids=Draft.Ids.ToList();
  Ui.SetWindow(this,original==null?"Widget hinzufügen":"Widget bearbeiten",880,712,a.Manager);
  var body=new DockPanel{Margin=new Thickness(25,19,25,20)};
  var bottom=Ui.Docked(body,new DockPanel{Margin=new Thickness(0,14,0,0)},Dock.Bottom);
  var commands=Ui.Docked(bottom,Ui.Row(),Dock.Right);
  Ui.Put(commands,Ui.Btn("Abbrechen",Close));Ui.Put(commands,Ui.Btn("Speichern",Save,true),0,10);
  message=Ui.Hint("");message.Foreground=Ink.B("FFB495");message.Margin=new Thickness(0,0,9,0);bottom.Children.Add(message);
  var heading=Ui.Docked(body,Ui.T(Title,24,Ui.Main,true));heading.Margin=new Thickness(0,0,0,14);
  var grid=new Grid();
  grid.ColumnDefinitions.Add(new ColumnDefinition{Width=new GridLength(1,GridUnitType.Star)});
  grid.ColumnDefinitions.Add(new ColumnDefinition{Width=new GridLength(1,GridUnitType.Star)});
  var left=new StackPanel{Margin=new Thickness(0,0,12,0)};
  grid.Children.Add(Ui.Scroll(left));
  preview=new Face(app.Feed,Draft){Height=169,Preview=true};
  left.Children.Add(preview);
  var fields=new UniformGrid{Columns=2};left.Children.Add(fields);
  var name=new StackPanel{Margin=new Thickness(0,0,5,0)};fields.Children.Add(name);
  Ui.Label(name,"Titel  ·  optional");title=Ui.Put(name,Ui.Field(Draft.Title));title.MaxLength=68;
  var mode=new StackPanel{Margin=new Thickness(5,0,0,0)};fields.Children.Add(mode);
  Ui.Label(mode,"Darstellung");type=Ui.Put(mode,Ui.Choice(Tile.Types,Array.IndexOf(Tile.Types,Draft.Type)));
  motif=new StackPanel();left.Children.Add(motif);Ui.Label(motif,"Motiv");
  room=Ui.Put(motif,Ui.Choice(Tile.Rooms.Values,Tile.Rooms.Keys.ToList().IndexOf(Draft.Room)));
  scale=new StackPanel();left.Children.Add(scale);Ui.Label(scale,"Skala von / bis");
  var bounds=new UniformGrid{Columns=2};scale.Children.Add(bounds);
  low=Ui.Put(bounds,Ui.Field(Draft.Min.ToString(State.De)));high=Ui.Put(bounds,Ui.Field(Draft.Max.ToString(State.De)),0,8);
  Ui.Label(left,"Akzentfarbe");
  var palette=Ui.Row();left.Children.Add(palette);colors=new Border[Ink.Colors.Length];
  for(int i=0;i<colors.Length;i++){
   int idx=i;var box=new Border{BorderThickness=new Thickness(1.7),Padding=new Thickness(3),CornerRadius=new CornerRadius(18)};
   var b=Ui.Btn("",()=>{Draft.Color=idx;Redraw();},false,true);
   b.Width=26;b.Height=26;b.MinHeight=26;b.Padding=new Thickness(0);b.Background=Ink.B(Ink.Colors[i]);
   b.ToolTip=new[]{"Pfirsich","Sonne","Minze","Lavendel","Himmel","Rosé"}[i];
   System.Windows.Automation.AutomationProperties.SetName(b,(string)b.ToolTip);box.Child=b;colors[i]=Ui.Put(palette,box,0,i==0?0:8);
  }
  Ui.Label(left,"Breite × Höhe  ·  in Windows-Anzeigepunkten");
  var sizes=new DockPanel();left.Children.Add(sizes);
  var presets=Ui.Docked(sizes,Ui.Row(),Dock.Right);
  var dims=new UniformGrid{Columns=2};sizes.Children.Add(dims);
  widthBox=Ui.Put(dims,Ui.Field(Math.Round(Draft.W).ToString()));heightBox=Ui.Put(dims,Ui.Field(Math.Round(Draft.H).ToString()),0,6);
  for(int i=0;i<3;i++){int j=i;var b=Ui.Btn(new[]{"S","M","L"}[i],()=>{
   widthBox.Text=new[]{"248","350","490"}[j];heightBox.Text=new[]{"146","194","280"}[j];},false,true);Ui.Put(presets,b,0,6);}
  locked=Ui.Put(left,Ui.Check("Position und Größe sperren",Draft.Locked),16);
  pin=Ui.Put(left,Ui.Check("Immer im Vordergrund",Draft.Top),12);
  var right=new DockPanel{Margin=new Thickness(14,0,0,0)};Grid.SetColumn(right,1);grid.Children.Add(right);
  count=Ui.Docked(right,Ui.T("Entitäten",16,Ui.Main,true));
  selected=Ui.Docked(right,new StackPanel{Margin=new Thickness(0,6,0,6)});
  var filter=Ui.Docked(right,Ui.T("Suche nach Name oder Entitäts-ID",13,Ui.Soft,true));filter.Margin=new Thickness(0,8,0,6);
  search=Ui.Docked(right,Ui.Field(""));search.Margin=new Thickness(0,0,0,9);
  candidates=new ListBox{Background=Ink.B("261F30"),BorderThickness=new Thickness(0),HorizontalContentAlignment=HorizontalAlignment.Stretch,Foreground=Ink.B(Ui.Main),Cursor=System.Windows.Input.Cursors.Hand};
  candidates.ItemContainerStyle=ItemContainer();
  ScrollViewer.SetHorizontalScrollBarVisibility(candidates,ScrollBarVisibility.Disabled);
  right.Children.Add(candidates);body.Children.Add(grid);Content=body;
  all=a.Feed.States.Values.OrderBy(e=>e.Name,StringComparer.CurrentCultureIgnoreCase).ToList();
  candidates.SelectionChanged+=delegate{
   var v=candidates.SelectedItem as ListBoxItem;if(v==null||updating)return;
   Toggle((string)v.Tag);
  };
  search.TextChanged+=delegate{Filter(true);};
  title.TextChanged+=delegate{Redraw();};room.SelectionChanged+=delegate{Redraw();};
  type.SelectionChanged+=delegate{Redraw();Selection();};
  low.TextChanged+=delegate{Redraw();};high.TextChanged+=delegate{Redraw();};
  Redraw();Selection();
 }
 static Style ItemContainer(){
  var style=new Style(typeof(ListBoxItem));
  var border=new FrameworkElementFactory(typeof(Border));
  border.SetValue(Border.BackgroundProperty,new TemplateBindingExtension(Control.BackgroundProperty));
  border.SetValue(Border.PaddingProperty,new Thickness(11,7,11,7));border.SetValue(Border.CornerRadiusProperty,new CornerRadius(8));
  border.AppendChild(new FrameworkElementFactory(typeof(ContentPresenter)));
  style.Setters.Add(new Setter(Control.TemplateProperty,new ControlTemplate(typeof(ListBoxItem)){VisualTree=border}));
  style.Setters.Add(new Setter(Control.BackgroundProperty,Brushes.Transparent));
  var tr=new Trigger{Property=UIElement.IsMouseOverProperty,Value=true};tr.Setters.Add(new Setter(Control.BackgroundProperty,Ink.B("443A51")));style.Triggers.Add(tr);
  return style;
 }
 public void Toggle(string id){
  if(ids.Contains(id))ids.Remove(id);
  else{
   if(Draft.Capacity==1)ids.Clear();
   if(ids.Count>=Draft.Capacity){message.Text="Entferne zuerst eine Entität aus der Auswahl.";updating=true;candidates.SelectedIndex=-1;updating=false;return;}
   ids.Add(id);
  }
  message.Text="";Redraw();Selection();
 }
 void Redraw(){
  Draft.Type=(string)type.SelectedItem??"Wert";Draft.Room=Tile.Rooms.Keys.ElementAt(Math.Max(0,room.SelectedIndex));
  Draft.Title=title.Text.Trim();Draft.Ids=ids.Take(Draft.Capacity).ToArray();
  if(Draft.Ids.Length==0)Draft.Ids=new[]{"Entität wählen"};
  double v;
  if(Parse(low.Text,out v))Draft.Min=v;if(Parse(high.Text,out v))Draft.Max=v;
  motif.Visibility=Draft.Type=="Raum"?Visibility.Visible:Visibility.Collapsed;
  scale.Visibility=Draft.Type=="Rundanzeige"?Visibility.Visible:Visibility.Collapsed;
  for(int i=0;i<colors.Length;i++)colors[i].BorderBrush=i==Draft.Color?Ink.B(Ui.Main):Brushes.Transparent;
  preview.InvalidateVisual();
 }
 void Selection(){
  selected.Children.Clear();
  count.Text="Auswahl   ·   "+ids.Count+" / "+Draft.Capacity;
  count.Foreground=Ink.B(ids.Count>Draft.Capacity?"FFAE99":Ui.Main);
  message.Text="";
  if(ids.Count>Draft.Capacity)message.Text="Entferne überzählige Einträge oder wähle eine Liste.";
  if(ids.Count==0)selected.Children.Add(Ui.Hint("Wähle unten eine Entität aus."));
  foreach(var id in ids){
   string key=id;
   var d=new DockPanel{Margin=new Thickness(0,3,0,0)};
   var remove=Ui.Docked(d,Ui.Btn("×",()=>Toggle(key),false,true),Dock.Right);remove.ToolTip="Aus Auswahl entfernen";
   if(id!=ids[0]){
    var up=Ui.Docked(d,Ui.Btn("↑",()=>{int i=ids.IndexOf(key);ids.RemoveAt(i);ids.Insert(i-1,key);Redraw();Selection();},false,true),Dock.Right);up.Margin=new Thickness(0,0,4,0);up.ToolTip="Nach oben";
   }
   var t=Ui.T(app.Feed.Get(id).Name,14,Ui.Peach,true);t.ToolTip=id;d.Children.Add(t);selected.Children.Add(d);
  }
  Filter();
 }
 void Filter(bool reset=false){
  updating=true;double offset=0;
  var scroll=VisualTreeHelper.GetChildrenCount(candidates)>0?FindScroll(candidates):null;
  if(scroll!=null&&!reset)offset=scroll.VerticalOffset;
  candidates.Items.Clear();var q=search.Text.Trim();
  foreach(var e in all.Where(v=>(v.Name+" "+v.Id).IndexOf(q,StringComparison.OrdinalIgnoreCase)>=0).OrderByDescending(v=>String.Equals(v.Id,q,StringComparison.OrdinalIgnoreCase)).Take(250)){
   var r=new DockPanel();
   var value=Ui.Docked(r,Ui.T(ids.Contains(e.Id)?"✓":e.Full,13,ids.Contains(e.Id)?"8DE2BC":Ui.Peach,true),Dock.Right);value.MaxWidth=95;value.Margin=new Thickness(7,0,0,0);
   var p=new StackPanel();r.Children.Add(p);p.Children.Add(Ui.T(e.Name,14,Ui.Main,true));Ui.Put(p,Ui.T(e.Id,11.5,Ui.Dim),2);
   var line=new ListBoxItem{Tag=e.Id,Content=r,ToolTip=e.Id+"   ·   "+e.Full};
   candidates.Items.Add(line);
  }
  if(candidates.Items.Count==0)candidates.Items.Add(new ListBoxItem{IsEnabled=false,Content=Ui.Hint("Keine Treffer. Prüfe Suche und Verbindung.")});
  if(candidates.Items.Count==250)candidates.Items.Add(new ListBoxItem{IsEnabled=false,Content=Ui.Hint("Weitere Entitäten findest du über die Suche.")});
  if(scroll!=null)scroll.ScrollToVerticalOffset(offset);updating=false;
 }
 static ScrollViewer FindScroll(DependencyObject o){
  if(o is ScrollViewer)return (ScrollViewer)o;
  for(int i=0;i<VisualTreeHelper.GetChildrenCount(o);i++){var v=FindScroll(VisualTreeHelper.GetChild(o,i));if(v!=null)return v;}return null;
 }
 static bool Parse(string s,out double n){
  return Double.TryParse(s.Trim().Replace(',','.'),NumberStyles.Float,CultureInfo.InvariantCulture,out n)&&!Double.IsInfinity(n)&&!Double.IsNaN(n);
 }
 public bool Validate(){
  Redraw();double w,h,l,u;
  if(ids.Count==0||ids.Count>Draft.Capacity){message.Text=Draft.Capacity==1?"Bitte eine Entität wählen.":"Bitte 1 bis "+Draft.Capacity+" Entitäten wählen.";return false;}
  if(!Parse(widthBox.Text,out w)||!Parse(heightBox.Text,out h)||w<210||w>1800||h<120||h>1200){
   message.Text="Breite 210–1800 und Höhe 120–1200 eingeben.";return false;}
  if(Draft.Type=="Rundanzeige"&&(!Parse(low.Text,out l)||!Parse(high.Text,out u)||u<=l)){
   message.Text="Der obere Grenzwert muss größer sein.";return false;}
  if((Draft.Type=="Verlauf"||Draft.Type=="Rundanzeige")&&ids.Any(id=>{var e=app.Feed.Get(id);return !e.Missing&&!e.Number.HasValue;})){
   message.Text="Für diese Ansicht einen Zahlenwert auswählen.";return false;}
  Draft.W=Math.Round(w);Draft.H=Math.Round(h);
  if(Draft.Type=="Liste")Draft.H=Math.Max(Draft.H,ids.Count*23+60);
  return true;
 }
 void Save(){if(Validate())DialogResult=true;}
}
}
