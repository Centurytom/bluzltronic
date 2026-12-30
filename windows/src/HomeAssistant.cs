using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.WebSockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Obj=System.Collections.Generic.Dictionary<string,object>;
namespace Bluz {
public class Link:IDisposable {
 public Action<Dictionary<string,State>> Snapshot;
 public Action<string,State> Change;
 public Action<string> Status;
 readonly CancellationTokenSource stop=new CancellationTokenSource();
 readonly JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=32*1024*1024,RecursionLimit=100};
 public static string Origin(string address){
  Uri u;
  if(!Uri.TryCreate(address.Trim(),UriKind.Absolute,out u)||u.UserInfo.Length!=0||u.Host.Length==0||u.Query.Length!=0||u.Fragment.Length!=0||u.Port<1)
   throw new ArgumentException("Gib die Serveradresse ohne Zugangsdaten oder Abfrageparameter ein.");
  if(u.Scheme=="http"){
   IPAddress ip;bool local=u.IsLoopback||u.Host.EndsWith(".local",StringComparison.OrdinalIgnoreCase);
   if(IPAddress.TryParse(u.Host,out ip)&&ip.AddressFamily==System.Net.Sockets.AddressFamily.InterNetwork){
    var a=ip.GetAddressBytes(); local=local||a[0]==10||(a[0]==192&&a[1]==168)||(a[0]==172&&a[1]>=16&&a[1]<=31);
   }
   if(!local)throw new ArgumentException("Verwende HTTPS. HTTP ist nur im lokalen Netz möglich.");
  }else if(u.Scheme!="https")throw new ArgumentException("Verwende eine vollständige HTTPS-Adresse.");
  return u.GetLeftPart(UriPartial.Authority);
 }
 static string Str(Obj o,string key){
  object v;return (o!=null&&o.TryGetValue(key,out v)&&v!=null)?v.ToString():"";
 }
 static State ReadState(Obj o){
  if(o==null||Str(o,"entity_id").Length==0)return null;
  object at;o.TryGetValue("attributes",out at);var a=at as Obj;
  return State.From(Str(o,"entity_id"),Str(a,"friendly_name"),Str(o,"state"),Str(a,"unit_of_measurement"),Str(a,"device_class"));
 }
 async Task Send(ClientWebSocket socket,object o){
  var data=Encoding.UTF8.GetBytes(json.Serialize(o));
  using(var ct=CancellationTokenSource.CreateLinkedTokenSource(stop.Token)){
   ct.CancelAfter(10000);await socket.SendAsync(new ArraySegment<byte>(data),WebSocketMessageType.Text,true,ct.Token);
  }
 }
 async Task<Obj> Receive(ClientWebSocket socket){
  byte[] buf=new byte[16384];
  using(var ms=new MemoryStream()){
   WebSocketReceiveResult part;
   do {
    part=await socket.ReceiveAsync(new ArraySegment<byte>(buf),stop.Token);
    if(part.MessageType!=WebSocketMessageType.Text||ms.Length+part.Count>json.MaxJsonLength)throw new IOException();
    ms.Write(buf,0,part.Count);
   }while(!part.EndOfMessage);
   return (Obj)json.DeserializeObject(Encoding.UTF8.GetString(ms.GetBuffer(),0,(int)ms.Length));
  }
 }
 async Task<Obj> Timed(ClientWebSocket s){
  var read=Receive(s);
  if(await Task.WhenAny(read,Task.Delay(16000,stop.Token))!=read){s.Abort();throw new TimeoutException();}
  return await read;
 }
 async Task Session(string origin,string token){
  using(var s=new ClientWebSocket()){
   var u=new UriBuilder(Origin(origin));u.Scheme=u.Scheme=="https"?"wss":"ws";u.Path="/api/websocket";
   using(var ct=CancellationTokenSource.CreateLinkedTokenSource(stop.Token)){
    ct.CancelAfter(12000);
    await s.ConnectAsync(u.Uri,ct.Token);
   }
   if(Str(await Timed(s),"type")!="auth_required")throw new IOException();
   await Send(s,new {type="auth",access_token=token});
   var auth=Str(await Timed(s),"type");
   if(auth=="auth_invalid")throw new UnauthorizedAccessException();
   if(auth!="auth_ok")throw new IOException();
   await Send(s,new {id=1,type="subscribe_events",event_type="state_changed"});
   await Send(s,new {id=2,type="get_states"});
   bool loaded=false;
   var read=Receive(s);
   int ping=2;
   bool waiting=false;
   var timer=Task.Delay(20000,stop.Token);
   while(!stop.IsCancellationRequested){
    if(await Task.WhenAny(read,timer)==timer){
     if(!loaded||waiting)throw new TimeoutException();
     waiting=true;await Send(s,new {id=++ping,type="ping"});timer=Task.Delay(20000,stop.Token);continue;
    }
    var m=await read;
    string type=Str(m,"type");
    if(type=="pong"&&Str(m,"id")==ping.ToString())waiting=false;
    else if(type=="result"){
     if(!Object.Equals(m["success"],true))throw new IOException();
     if(Str(m,"id")=="2"){
      var d=new Dictionary<string,State>();
      foreach(var raw in (IEnumerable)m["result"]){
       var e=ReadState(raw as Obj);if(e!=null)d[e.Id]=e;
      }
      loaded=true;Snapshot(d);
     }
    }else if(type=="event"&&loaded){
     var ev=(Obj)m["event"];var data=(Obj)ev["data"];
     string id=Str(data,"entity_id");
     if(id!=""&&data.ContainsKey("new_state"))Change(id,ReadState(data["new_state"] as Obj));
    }
    read=Receive(s);
   }
  }
 }
 public void Start(string origin,string token){
  Task.Run(async delegate{
   while(!stop.IsCancellationRequested){
    try{
     Status("Verbindung wird aufgebaut …");await Session(origin,token);
    }catch(UnauthorizedAccessException){Status("Zugriff abgelehnt · Token prüfen");return;}
    catch(Exception){
     if(stop.IsCancellationRequested)return;
     Status("Offline · neuer Versuch in 12 s");
    }
    try{await Task.Delay(12000,stop.Token);}catch(OperationCanceledException){return;}
   }
  });
 }
 public void Dispose(){stop.Cancel();}
}
}
