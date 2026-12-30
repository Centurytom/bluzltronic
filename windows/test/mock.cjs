// Optional smoke test. Run from the project directory after src\build.cmd test.
// Requires Node.js with the "ws" package available to this file.
const cp=require("node:child_process");
const WebSocketServer = process.env.BLUZ_TEST_WS_BUNDLE ?
  require(process.env.BLUZ_TEST_WS_BUNDLE).wsServer : require("ws").WebSocketServer;
const wss=new WebSocketServer({host:"127.0.0.1",port:0});
wss.on("connection",(ws,req)=>{
 if(req.url!=="/api/websocket")return ws.close();
 let auth=false;
 const send=x=>ws.send(JSON.stringify(x));
 const state=state=>({entity_id:"sensor.temp",state,attributes:{friendly_name:"Temperatur",unit_of_measurement:"°C",device_class:"temperature"}});
 send({type:"auth_required",ha_version:"test"});
 ws.on("message",raw=>{
  const msg=JSON.parse(raw.toString());
  if(msg.type==="auth"){
   auth=msg.access_token==="just-a-fixture";send({type:auth?"auth_ok":"auth_invalid"});return;
  }
  if(!auth)return ws.close();
  if(msg.type==="subscribe_events"&&msg.event_type==="state_changed")send({type:"result",id:msg.id,success:true,result:null});
  else if(msg.type==="get_states"){
   send({type:"result",id:msg.id,success:true,result:[state("22.5")]});
   send({type:"event",id:1,event:{event_type:"state_changed",data:{entity_id:"sensor.temp",new_state:state("23.7")}}});
  }else if(msg.type==="ping")send({type:"pong",id:msg.id});
  else throw Error("Unexpected request "+msg.type);
 });
});
wss.on("listening",()=>{
 const args=["http://127.0.0.1:"+wss.address().port];
 if(process.argv.includes("--windows"))args.push("windows");
 const p=cp.spawn("out/Verify.exe",args,{stdio:"inherit",windowsHide:true});
 p.on("exit",code=>{for(let c of wss.clients)c.terminate();wss.close();process.exitCode=code||0;});
});
