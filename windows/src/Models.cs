using System;
using System.IO;
using System.Globalization;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Web.Script.Serialization;
using System.Security.Cryptography;
using System.Reflection;
[assembly:System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.8")]
[assembly:AssemblyTitle("BLUZLTRONIC Desktop")]
[assembly:AssemblyProduct("BLUZLTRONIC")]
[assembly:AssemblyVersion("0.1.0.0")]
namespace Bluz {
public class Tile {
 public string Title="", Type="Wert", Room="living";
 public string[] Ids=new string[0];
 public int Color;
 public double W=350,H=194,X=-30000,Y=-30000,Min=0,Max=100;
 public bool Top,Locked,Hidden;
 public Tile Copy(){var c=(Tile)MemberwiseClone(); c.Ids=(string[])Ids.Clone();return c;}
 public static string[] Types={"Wert","Verlauf","Rundanzeige","Raum","Liste"};
 public static Dictionary<string,string> Rooms=new Dictionary<string,string>{
 {"living","Wohnzimmer"},{"kitchen","Küche"},{"bedroom","Schlafzimmer"},{"bathroom","Badezimmer"},{"office","Büro"},{"kids","Kinderzimmer"},{"dining","Esszimmer"},{"wc","WC"},{"utility","Hauswirtschaftsraum"},{"basement","Kellerraum"},{"boiler","Heizraum"},{"pantry","Vorratsraum"},{"bar","Bar"},{"ev-car","Elektroauto"}};
 [ScriptIgnore]public int Capacity {get{return Type=="Liste"?6:Type=="Raum"?3:1;}}
 public static Tile New(string title,string type,int color,string room,params string[] ids){return new Tile{Title=title,Type=type,Color=color,Room=room,Ids=ids};}
 public static List<Tile> Examples(){
  return new List<Tile>{
   New("Wohnzimmer","Raum",0,"living","sensor.wohnzimmer_temperatur","sensor.luftfeuchte","binary_sensor.anwesenheit"),
   New("Solarleistung","Verlauf",1,"living","sensor.pv_leistung"),
   New("Batteriespeicher","Rundanzeige",2,"living","sensor.speicher"),
   New("Küche","Raum",3,"kitchen","sensor.kaffee","sensor.temperatur_kueche","light.kueche")
  };
 }
}
public class Settings {
 public bool Demo=true;
 public string Server="",Secret="";
 public List<Tile> Examples=Tile.Examples(),Real=new List<Tile>();
 [ScriptIgnore]public List<Tile> Tiles { get {return Demo?Examples:Real;} }
 public static string Protect(string token,string server){
  return Convert.ToBase64String(ProtectedData.Protect(Encoding.UTF8.GetBytes(token),Encoding.UTF8.GetBytes("BLUZLTRONIC:"+server),DataProtectionScope.CurrentUser));
 }
 public string Token(){
  if(String.IsNullOrEmpty(Secret))return "";
  return Encoding.UTF8.GetString(ProtectedData.Unprotect(Convert.FromBase64String(Secret),Encoding.UTF8.GetBytes("BLUZLTRONIC:"+Server),DataProtectionScope.CurrentUser));
 }
 public static Settings Load(string file){
  if(!File.Exists(file))return new Settings();
  var cfg=new JavaScriptSerializer().Deserialize<Settings>(File.ReadAllText(file));
  if(cfg==null||cfg.Real==null||cfg.Examples==null)throw new FormatException();
  foreach(var t in cfg.Real.Concat(cfg.Examples)){
   if(t==null||t.Ids==null||t.Ids.Length<1||t.Ids.Any(String.IsNullOrEmpty)||t.Title==null||!Tile.Types.Contains(t.Type)||!Tile.Rooms.ContainsKey(t.Room))throw new FormatException();
   t.W=Math.Max(210,Math.Min(1800,t.W)); t.H=Math.Max(120,Math.Min(1200,t.H));
   if(t.Color<0||t.Color>=6)t.Color=0;
  }
  return cfg;
 }
 public void Save(string file){
  Directory.CreateDirectory(Path.GetDirectoryName(file));
  string temp=file+".tmp";
  File.WriteAllText(temp,new JavaScriptSerializer().Serialize(this),new UTF8Encoding(false));
  if(File.Exists(file))File.Replace(temp,file,null);else File.Move(temp,file);
 }
}
public class State {
 public string Id,Name,Value,Unit,Kind;
 public static readonly CultureInfo De=CultureInfo.GetCultureInfo("de-DE");
 public double? Number {
  get{double x;return Double.TryParse(Value,NumberStyles.Float,CultureInfo.InvariantCulture,out x)&& !double.IsInfinity(x)&&!double.IsNaN(x)?(double?)x:null;}
 }
 public bool Missing {get{return Value=="unknown"||Value=="unavailable"||String.IsNullOrEmpty(Value);}}
 static readonly Dictionary<string,string> Labels=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase){
  {"on","Ein"},{"off","Aus"},{"ready","Bereit"},{"brewing","Zubereitung"},{"turned_off","Aus"},{"heating","Heizt"},{"rinsing","Spülen"},{"running","Läuft"},{"unknown","Unbekannt"},{"unavailable","Nicht verfügbar"},{"home","Zu Hause"},{"not_home","Abwesend"},{"locked","Verriegelt"},{"unlocked","Entriegelt"},{"open","Offen"},{"closed","Geschlossen"},{"charging","Lädt"},{"discharging","Entlädt"},{"playing","Wiedergabe"},{"paused","Pausiert"},{"idle","Inaktiv"},{"cool","Kühlen"},{"heat","Heizen"},{"auto","Automatik"},{"sunny","Sonnig"},{"cloudy","Bewölkt"},{"rainy","Regen"},{"partlycloudy","Wolkig"},{"clear-night","Klar"},{"detected","Erkannt"},{"standby","Bereit"}};
 public string Text {
  get{
   if(Number.HasValue)return Number.Value.ToString("#,0.##",De);
   if(Value=="on"||Value=="off"){
    bool on=Value=="on";
    if(Kind=="presence"||Kind=="occupancy")return on?"Anwesend":"Abwesend";
    if(Kind=="motion")return on?"Bewegung":"Ruhe";
    if(Kind=="door"||Kind=="window"||Kind=="opening"||Kind=="garage_door")return on?"Offen":"Geschlossen";
    if(Kind=="connectivity")return on?"Verbunden":"Getrennt";
    if(Kind=="problem")return on?"Störung":"In Ordnung";
    if(Kind=="moisture")return on?"Feucht":"Trocken";
   }
   string v; return Labels.TryGetValue(Value??"",out v)?v:(Value??"–").Replace('_',' ');
  }
 }
 public string Full {get{return Text+(Number.HasValue&&!String.IsNullOrWhiteSpace(Unit)?" "+Unit:"");}}
 public static State From(string id,string name,string raw,string unit="",string kind=""){
  return new State{Id=id,Name=String.IsNullOrWhiteSpace(name)?id:name,Value=raw,Unit=unit??"",Kind=kind??""};
 }
 public static Dictionary<string,State> Samples(int tick){
  var d=new Dictionary<string,State>();
  foreach(var x in new[]{
   From("sensor.wohnzimmer_temperatur","Raumtemperatur","22.4","°C","temperature"),
   From("sensor.luftfeuchte","Luftfeuchte","48","%","humidity"),
   From("binary_sensor.anwesenheit","Präsenz","on","","occupancy"),
   From("sensor.pv_leistung","Photovoltaik",(4.82+0.32*Math.Sin(tick*0.68)).ToString("F2",CultureInfo.InvariantCulture),"kW","power"),
   From("sensor.speicher","Ladestand","78","%","battery"),
   From("sensor.kaffee","DeLonghi","ready"),
   From("sensor.temperatur_kueche","Küche","21.8","°C","temperature"),
   From("light.kueche","Küchenlicht","on"),
   From("sensor.wallbox","Wallbox","3.7","kW","power"),
   From("sensor.auto","Fahrzeug","64","%","battery"),
   From("sensor.aussen","Außentemperatur","8.5","°C","temperature"),
   From("binary_sensor.fenster","Fenster","off","","window"),
   From("sensor.verbrauch","Hausverbrauch","1.36","kW","power"),
   From("weather.home","Wetter","sunny")})d[x.Id]=x;
  return d;
 }
}
public class Feed {
 public Dictionary<string,State> States=new Dictionary<string,State>();
 public Dictionary<string,List<double>> History=new Dictionary<string,List<double>>();
 public bool Demo,Online;
 public string Status="Beispieldaten";
 public int Tick;
 public State Get(string id){
  State s;return States.TryGetValue(id,out s)?s:State.From(id,id,"unavailable");
 }
 public void Remember(State e){
  if(!e.Number.HasValue)return;
  List<double> h;
  if(!History.TryGetValue(e.Id,out h))History[e.Id]=h=new List<double>();
  h.Add(e.Number.Value);if(h.Count>60)h.RemoveAt(0);
 }
 public void DemoStart(){
  Demo=Online=true;Status="Beispieldaten";Tick=0;States=State.Samples(0);History.Clear();
  History["sensor.pv_leistung"]=new List<double>{1.2,1.31,1.13,1.48,1.4,1.65,2.1,2.32,2.21,2.4,2.16,2.09,2.39,2.15,2.4,2.7,3.21,3.04,3.14,3.63,3.45,3.56,3.19,3.1,3.29,3.6,3.39,3.74,4.2,4.42,4.33,4.66,4.44,4.18,4.24,4.48,4.5,4.69,4.45,4.62,4.79,4.82};
 }
}
}
