using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Globalization;
namespace Bluz {
public static class Ink {
 public static Color C(string hex){return (Color)ColorConverter.ConvertFromString("#"+hex);}
 public static SolidColorBrush B(string hex){return new SolidColorBrush(C(hex));}
 public static string[] Colors={"FFB892","FFCF77","83E0BA","C3ACFF","85CEF7","FA97AD"};
 public static Dictionary<string,BitmapSource> Images=new Dictionary<string,BitmapSource>();
 public static BitmapSource Asset(string name){
  if(!Images.ContainsKey(name)){
   using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name+".png")){
    BitmapImage im=new BitmapImage();im.BeginInit();im.CacheOption=BitmapCacheOption.OnLoad;
    im.StreamSource=s;im.EndInit();im.Freeze();Images[name]=im;
   }
  }return Images[name];
 }
 public static Brush Tint(string hex,byte alpha){
  Color c=C(hex);c.A=alpha;return new SolidColorBrush(c);
 }
}
public class Face:FrameworkElement {
 public Tile Spec;
 public Feed Data;
 public bool Preview;
 DrawingContext dc;
 double w,h,k,p;
 string accent;
 const string White="FFF8F4",Gray="CBC3D4";
 public Face(Feed data,Tile t){Data=data;Spec=t;ClipToBounds=true;SnapsToDevicePixels=true;}
 static Typeface Normal=new Typeface("Segoe UI");
 static Typeface Strong=new Typeface("Segoe UI Semibold");
 double Text(string text,double x,double y,double size,string color,double max,bool bold=false,bool right=false,bool center=false){
  if(max<=0||String.IsNullOrEmpty(text))return 0;
  text=text.Replace("\r"," ").Replace("\n"," ");
  if(text.Length>180)text=text.Substring(0,177)+"…";
  var ft=new FormattedText(text,State.De,FlowDirection.LeftToRight,bold?Strong:Normal,Math.Max(8,size),Ink.B(color),VisualTreeHelper.GetDpi(this).PixelsPerDip);
  if(ft.Width>max){
   ft.SetFontSize(Math.Max(Math.Min(11*k,size),size*max*.95/ft.Width));
   if(ft.Width>max){ft.MaxTextWidth=Math.Max(1,max);ft.MaxLineCount=1;ft.Trimming=TextTrimming.CharacterEllipsis;}
  }
  dc.DrawText(ft,new Point(center?x-ft.Width/2:right?x-ft.Width:x,y-ft.Height/2));return ft.Width;
 }
 void Line(double x,double y,double x2,double y2,Brush b,double width){
  dc.DrawLine(new Pen(b,width){StartLineCap=PenLineCap.Round,EndLineCap=PenLineCap.Round},new Point(x,y),new Point(x2,y2));
 }
 void Symbol(State e,double x,double y,double size){
  string path="M12,3 L3,11 M12,3 L21,11 M5,10 V20 H10 V14 H14 V20 H19 V10";
  string key=e.Id.ToLowerInvariant();
  if(Spec.Type=="Raum"&&Spec.Room!="ev-car"){}
  else if(e.Kind=="battery"||Spec.Type=="Rundanzeige")path="M3,7 H19 V17 H3 Z M22,10 V14 M7,10 V14 M10,10 V14 M13,10 V14";
  else if(key.Contains("pv_")||key.Contains("solar")||key.StartsWith("weather."))path="M16.5,12 A4.5,4.5 0 1 1 7.5,12 A4.5,4.5 0 1 1 16.5,12 M12,2 V4 M12,20 V22 M2,12 H4 M20,12 H22 M5,5 L6.5,6.5 M17.5,17.5 L19,19 M5,19 L6.5,17.5 M17.5,6.5 L19,5";
  else if(e.Kind=="temperature")path="M9,14 V5 A3,3 0 0 1 15,5 V14 A4.8,4.8 0 1 1 9,14 M12,10 V18 M18,6 H21 M18,10 H20";
  else if(e.Kind=="power")path="M14,2 L4,14 H11 L10,22 L20,9 H13 Z";
  else if(Spec.Type=="Liste")path="M3,6 H4 M8,6 H21 M3,12 H4 M8,12 H21 M3,18 H4 M8,18 H21";
  else path="M2,13 H6 L10,4 L14,20 L18,11 H22";
  dc.PushTransform(new TranslateTransform(x,y));dc.PushTransform(new ScaleTransform(size/24,size/24));
  dc.DrawGeometry(null,new Pen(Ink.B(accent),1.85){LineJoin=PenLineJoin.Round,StartLineCap=PenLineCap.Round,EndLineCap=PenLineCap.Round},Geometry.Parse(path));
  dc.Pop();dc.Pop();
 }
 void MainValue(State e,double x,double y,double max,double font){
  var value=e.Text;
  double unit=e.Number.HasValue&&!String.IsNullOrEmpty(e.Unit)?Math.Min(max*.32,(e.Unit.Length*11+5)*k):0;
  double used=Text(value,x,y,font,e.Missing?Gray:White,max-unit,true);
  if(unit>0)Text(e.Unit,x+used+4*k,y+font*.18,Math.Min(21*k,font*.49),accent,unit-3*k,true);
 }
 void Artwork(string name,Rect r){
  var b=Ink.Asset(name);
  var mask=new RadialGradientBrush();
  mask.GradientStops.Add(new GradientStop(Colors.White,0.64));
  mask.GradientStops.Add(new GradientStop(Colors.Transparent,1));
  mask.RadiusX=.53;mask.RadiusY=.54;
  dc.PushOpacityMask(mask);dc.DrawImage(b,r);dc.Pop();
 }
 void Room(State e,State[] items){
  double ww=w*.51;
  var image=Ink.Asset(Spec.Room);
  double ratio=(double)image.PixelWidth/image.PixelHeight;
  double hh=Math.Min(h*.9,ww/ratio);ww=ratio*hh;
  Artwork(Spec.Room,new Rect(w-ww+2*k,(h-hh)*.59,ww,hh));
  double area=Math.Max(50,w-ww-p-3*k);
  double valueY=items.Length==1?h*.56:items.Length==2?h*.49:e.Number.HasValue?h*.44:h*.404;
  MainValue(e,p,valueY,area,Math.Min(45*k,h*.23));
  if(items.Length==1)Text(e.Name,p,h*.80,14*k,Gray,area);
  if(!e.Number.HasValue&&items.Length==3&&e.Name!=Spec.Title)Text(e.Name,p,h*.592,12*k,accent,area);
  for(int i=1;i<items.Length;i++){
   double y=items.Length==2?h*.78:(i==1?h*.715:h*.86);
   State s=items[i];
   dc.DrawEllipse(Ink.B(s.Missing?Gray:accent),null,new Point(p+3*k,y),2.7*k,2.7*k);
   string v=s.Full;
   if(s.Kind=="humidity")v+="  Luftfeuchte";
   else if(s.Id.StartsWith("light."))v=s.Name+" "+s.Text.ToLowerInvariant();
   else if(s.Number.HasValue&&s.Unit!="°C")v=s.Name+"  "+s.Full;
   Text(v,p+12*k,y,14*k,Gray,area-10*k);
  }
 }
 void Chart(State e){
  MainValue(e,p,h*.428,w-2*p,Math.Min(44*k,h*.25));
  List<double> samples;
  if(!Data.History.TryGetValue(e.Id,out samples)||samples.Count<2||!e.Number.HasValue){
   Text(e.Number.HasValue?"Sammle Messwerte …":"Numerischer Sensor benötigt",p,h*.78,14*k,Gray,w-2*p);return;
  }
  double lo=samples.Min(),hi=samples.Max(),range=hi-lo;
  double top=h*.62,bottom=h*.89;
  var fig=new PathFigure();var points=new List<Point>();
  for(int i=0;i<samples.Count;i++){
   double norm=range==0?.5:(samples[i]-lo)/range;
   var pt=new Point(p+(w-p*2)*i/(samples.Count-1),bottom-(bottom-top)*norm);
   points.Add(pt);if(i==0)fig.StartPoint=pt;else fig.Segments.Add(new LineSegment(pt,true));
  }
  for(int i=0;i<3;i++){double yy=top+i*(bottom-top)/2;Line(p,yy,w-p,yy,Ink.Tint(Gray,30),1);}
  var outline=new PathGeometry(new[]{fig});
  var fill=fig.Clone();fill.Segments.Add(new LineSegment(new Point(w-p,h),false));fill.Segments.Add(new LineSegment(new Point(p,h),false));fill.IsClosed=true;
  Color c=Ink.C(accent);c.A=90;var c2=c;c2.A=0;
  dc.DrawGeometry(new LinearGradientBrush(c,c2,90),null,new PathGeometry(new[]{fill}));
  dc.DrawGeometry(null,new Pen(Ink.B(accent),2*k){LineJoin=PenLineJoin.Round},outline);
  dc.DrawEllipse(Ink.B(accent),new Pen(Ink.B("352D37"),1.8*k),points.Last(),4.4*k,4.4*k);
 }
 void Ring(State e){
  double r=Math.Min(w*.165,h*.313);
  var center=new Point(w-p-r-6*k,h*.56);
  var pen=new Pen(Ink.B(accent),Math.Max(6,r*.16)){StartLineCap=PenLineCap.Round,EndLineCap=PenLineCap.Round};
  dc.DrawEllipse(null,new Pen(Ink.Tint(accent,44),pen.Thickness),center,r,r);
  double fraction=e.Number.HasValue&&Spec.Max>Spec.Min?Math.Min(1,Math.Max(0,(e.Number.Value-Spec.Min)/(Spec.Max-Spec.Min))):0;
  if(fraction>=1)dc.DrawEllipse(null,pen,center,r,r);
  else if(fraction>0){
   double angle=2*Math.PI*fraction;
   var f=new PathFigure{StartPoint=new Point(center.X,center.Y-r)};
   f.Segments.Add(new ArcSegment(new Point(center.X+r*Math.Sin(angle),center.Y-r*Math.Cos(angle)),new Size(r,r),0,fraction>.5,SweepDirection.Clockwise,true));
   dc.DrawGeometry(null,pen,new PathGeometry(new[]{f}));
  }
  if(e.Kind=="battery"&&e.Number.HasValue){
   double q=r*.8;
   Symbol(e,center.X-q/2,center.Y-q/2,q);
  }else Text(e.Number.HasValue?fraction.ToString("0 %",State.De):"–",center.X,center.Y,r*.34,accent,r*1.4,true,false,true);
  var area=center.X-r-p-18*k;
  MainValue(e,p,h*.54,area,Math.Min(49*k,h*.27));
  Text(Spec.Min.ToString("0.##",State.De)+" – "+Spec.Max.ToString("0.##",State.De)+" "+e.Unit,p,h*.81,14*k,Gray,area);
 }
 void Rows(State[] items){
  double a=h*.26,step=(h-a-p*.62)/items.Length;
  for(int i=0;i<items.Length;i++){
   double y=a+(i+.5)*step;
   if(i>0)Line(p,a+i*step,w-p,a+i*step,Ink.Tint(Gray,34),1);
   double size=Math.Min(16*k,step*.66);
   Text(items[i].Name,p,y,size,Gray,(w-2*p)*.56);
   Text(items[i].Full,w-p,y,size,accent,(w-2*p)*.415,true,true);
  }
 }
 protected override void OnRender(DrawingContext d){
  base.OnRender(d);
  if(Spec==null||Spec.Ids.Length==0||ActualWidth<128||ActualHeight<82)return;
  dc=d;w=ActualWidth;h=ActualHeight;
  k=Math.Max(.64,Math.Min(2.6,Math.Min(w/362,h/190)));p=20*k;accent=Ink.Colors[Spec.Color];
  var items=Spec.Ids.Select(Data.Get).ToArray();var e=items[0];
  var rect=new Rect(.75,.75,w-1.5,h-1.5);double radius=21*k;
  d.PushClip(new RectangleGeometry(rect,radius,radius));
  d.DrawRoundedRectangle(new LinearGradientBrush(Ink.C("3D3345"),Ink.C("241F30"),56),null,rect,radius,radius);
  var glow=new RadialGradientBrush();glow.RadiusX=.8;glow.RadiusY=1.1;
  glow.Center=glow.GradientOrigin=new Point(.95,.1);
  Color warm=Ink.C(accent);warm.A=39;var clear=warm;clear.A=0;
  glow.GradientStops.Add(new GradientStop(warm,0));glow.GradientStops.Add(new GradientStop(clear,1));
  d.DrawRectangle(glow,null,rect);
  double mid=29*k;
  Symbol(e,p,mid-10*k,20*k);
  string label=Spec.Title.Length>0?Spec.Title:e.Name;
  bool mark=Data.Demo&&!Preview||!Data.Online;
  Text(label,p+29*k,mid,16*k,White,w-2*p-59*k-(mark?55*k:0),true);
  if(mark)Text(Data.Demo?"DEMO":"OFFLINE",w-p-26*k,mid,10*k,Data.Demo?Gray:"FFA394",55*k,true,true);
  if(Preview&&Spec.Ids[0]=="Entität wählen"){
   Text("＋",w*.5,h*.49,38*k,accent,62*k,true,false,true);
   Text("Vorschau nach der Auswahl",w*.5,h*.77,15*k,Gray,w-2*p,false,false,true);
   d.Pop();d.DrawRoundedRectangle(null,new Pen(Ink.Tint("FFFFFF",36),1),rect,radius,radius);dc=null;return;
  }
  if(!Data.Online){d.PushOpacity(.58);}
  switch(Spec.Type){
   case "Raum":Room(e,items);break;
   case "Rundanzeige":Ring(e);break;
   case "Verlauf":Chart(e);break;
   case "Liste":Rows(items);break;
   default:
    MainValue(e,p,h*.55,w-2*p,Math.Min(58*k,h*.32));
    Text(e.Name,p,h*.84,15*k,Gray,w-2*p);break;
  }
  if(!Data.Online)d.Pop();
  d.Pop();d.DrawRoundedRectangle(null,new Pen(Ink.Tint("FFFFFF",36),1),rect,radius,radius);dc=null;
 }
}
}
