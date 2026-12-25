/* Real card, mock HA bus. Never accesses a live charger. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { mkStates, CALLWS_SRC, CALLAPI_SRC } from './mock.mjs';
import { evAvailable, measure, evReadings, evCommand } from '../src/pages/ev-data.js';
import { detect } from '../src/editor/detect.js';
const states = mkStates(), ev = {vehicle:'E-Auto · Garage',controls:true};
function add(key,domain,suffix,value,unit,attrs={}) {
  const id = domain + '.evcc_garage_' + suffix;
  ev[key] = id;
  states[id] = {entity_id:id,state:String(value),attributes:{unit_of_measurement:unit, friendly_name:suffix, ...attrs}};
}
add('power','sensor','charge_power',7350,'W');
add('connected','binary_sensor','connected','on');
add('charging','binary_sensor','charging','on');
add('current','sensor','chargecurrent',10.7,'A');
add('phases','sensor','phases_active',3);
add('energy','sensor','chargedenergy',18640,'Wh');
add('solar_share','sensor','session_solar_percentage',78,'%');
add('price','sensor','sessionpriceperkwh',0.142,'€/kWh');
add('cost','sensor','sessionprice',2.65,'€');
add('duration','sensor','charge_duration',168,'min');
add('remaining','sensor','chargeremainingduration',4200,'s');
add('remaining_energy','sensor','charge_remaining_energy',8.4,'kWh');
add('soc','sensor','vehicle_soc',68,'%');
add('range','sensor','vehiclerange',324,'km');
add('mode','select','mode','minpv',null,{options:['off','pv','minpv','now']});
add('limit_soc','number','limitsoc',80,'%',{min:20,max:100,step:5});
add('max_current','select','maxcurrent','16','A',{options:['6','10','13','16']});
ev.charge_switch='switch.garage_charge';
states[ev.charge_switch]={entity_id:ev.charge_switch,state:'on',attributes:{}};

assert.equal(evAvailable({}),false);
assert.equal(evAvailable({...ev,enabled:false}),false);
assert.equal(evAvailable({power:'sensor.charger'}),true);
assert.equal(measure({state:'unknown'},'power'),null);
assert.equal(measure({state:'-1'},'seconds'),null);
assert.equal(measure({state:'0'},'energy'),0);
assert.equal(measure({state:'42',attributes:{unit_of_measurement:'A'}},'power'),null);
assert.equal(measure({state:'104'},'percent'),null);
const sample=evReadings(ev,states);
assert.equal(sample.status,'charging');
assert(Math.abs(sample.power-7.35)<1e-10);
assert.equal(sample.energy,18.64);
assert.equal(sample.duration,10080);
assert.equal(sample.remaining,4200);
assert.equal(evReadings({...ev,price:''},states).price,2.65/18.64);
assert.equal(evReadings(ev,{...states,[ev.connected]:{state:'off'}}).active,false);
assert.equal(evReadings({power:'sensor.a'},{'sensor.a':{state:'unavailable'}}).status,'unknown');
assert.equal(evCommand({...ev,controls:false},states,'charge_switch','off'),undefined);
assert.equal(evCommand(ev,states,'mode','invalid'),undefined);
assert.equal(evCommand(ev,{...states,[ev.limit_soc]:{...states[ev.limit_soc],state:'100'}},'limit_soc',1),undefined);
assert.equal(evCommand(ev,{...states,[ev.mode]:{...states[ev.mode],state:'unavailable'}},'mode','off'),undefined);
const suggestions=detect('ev',{}, {states});
for (const [k,v] of Object.entries(ev)) {
  if (['vehicle','controls','charge_switch'].includes(k)) continue;
  assert.equal(suggestions.find(x=>x.path===k)?.value,v,k);
}
const multi = {...states, 'sensor.evcc_terrace_chargepower':{state:'1'},'sensor.evcc_terrace_vehiclesoc':{state:'86'}};
assert.deepEqual(detect('ev',{}, {states:multi}).map(x=>[x.path,x.strong]),[['power',false]]);
assert.equal(detect('ev',{ev:{power:ev.power}}, {states:multi}).find(x=>x.path==='soc').value,ev.soc);

const full=JSON.parse(fs.readFileSync('dev/configs/full.json','utf8')), browser=await chromium.launch();
const errors=[];
try {
  for (const [width,height] of [[1280,800],[390,844],[360,740]]) {
    const phone=width<700;
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.on('console',m=>{ if(['warning','error'].includes(m.type())) errors.push(m.text()); });
    await page.setContent('<!doctype html><body style="margin:0"><oriel-shell style="display:block;width:100vw"></oriel-shell></body>');
    await page.addScriptTag({path:'dist/oriel-de.js',type:'module'});
    await page.waitForFunction(()=>customElements.get('oriel-shell'));
    await page.evaluate(({states,full,ev,ws,api,phone})=>{
      window.card=document.querySelector('oriel-shell');window.ev=ev;
      window.calls=[];window.historyCalls=0;window.__ws=[];window.__api=[];
      const fallback=eval('('+ws+')');
      card.setConfig({...full,ev, general:{...full.general,theme:phone?'midnight-signal':'classic'}});
      card.hass={states,language:'de',locale:{language:'de-AT'},services:{},config:{currency:'EUR',components:[]},
        callApi:eval('('+api+')'),callService:async(...args)=>{calls.push(args);if(window.fail)throw Error('Rejected');},
        callWS:async q=>{
          if(q.type==='history/history_during_period'&&q.entity_ids?.[0]===ev.power) {
            historyCalls++;
            const values=[0,0,0,0,0,0,0,0,2800,3400,3650,3650,4180,5700,5300,5200,4150,4090,5450,6000,5100,5260,7350,7350,7350];
            return {[ev.power]:values.map((v,i)=>({s:String(v),lu:Date.parse(q.start_time)/1000+i*600}))};
          }
          return fallback(q);
        }};
    },{states,full,ev,ws:CALLWS_SRC,api:CALLAPI_SRC,phone});
    if (phone && !await page.locator('#tabs [data-t=ev]').count()) {
      await page.click('#tabs [data-more]');await page.click('#moreG [data-t=ev]');
    } else await page.click(phone?'#tabs [data-t=ev]':'#rail [data-k=ev]');
    await page.waitForSelector('#evWrap');
    await page.waitForSelector('#evWrap .evChart path');
    await page.mouse.move(1,1);
    await page.evaluate(async()=>{await document.fonts.ready;const i=new Image();i.src=card.$('evCar').querySelector('image').getAttribute('href');await i.decode()});
    if(process.env.EV_SHOTS) {
      fs.mkdirSync('dev/out',{recursive:true});
      await page.screenshot({path:`dev/out/ev-${width}.jpg`,quality:93});
    }
    assert.match(await page.textContent('#evPower'),/7,35kW/);
    assert.equal(await page.textContent('#evSoc'),'68%');
    assert.equal(await page.textContent('#evRemaining'),'1 h 10 min');
    assert.equal(await page.locator('#evRing').getAttribute('stroke-dasharray'),'68 100');
    assert.equal(await page.evaluate(()=>calls.length),0);
    assert(await page.evaluate(()=>[...card.shadowRoot.querySelectorAll('#evWrap,#evWrap .evPanel,#evWrap .evSource,#evWrap .evStat,#evWrap .evPair')].every(e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1)));
    assert.equal(await page.evaluate(()=>card.shadowRoot.querySelectorAll('#enBLv').length),1);
    assert.equal(await page.evaluate(()=>card.shadowRoot.querySelectorAll('#evBLv').length),1);
    await page.selectOption('#evMode select','pv');
    await page.click('#evLimit [data-dir="1"]');
    await page.selectOption('#evMax select','10');
    await page.click('#evSwitch button');
    assert.deepEqual(await page.evaluate(()=>calls),[
      ['select','select_option',{entity_id:ev.mode,option:'pv'}],
      ['number','set_value',{entity_id:ev.limit_soc,value:85}],
      ['select','select_option',{entity_id:ev.max_current,option:'10'}],
      ['switch','turn_off',{entity_id:ev.charge_switch}],
    ]);
    await page.evaluate(()=>{window.fail=true});
    await page.selectOption('#evMode select','now');
    await page.waitForSelector('#evError');
    await page.evaluate(()=>{
      card.hass={...card.hass,states:{...card.hass.states,[ev.connected]:{state:'off'},[ev.soc]:{state:'unavailable'}}};
    });
    assert.equal(await page.textContent('#evSoc'),'–');
    assert.equal(await page.textContent('#evState'),'Nicht verbunden');
    assert.equal(await page.evaluate(()=>historyCalls),1);
    await page.evaluate(()=>{
      const mapped={power:'sensor.measured',mode:'input_select.wallbox',max_current:'input_number.limit',charge_switch:'input_boolean.ev'};
      card.hass={...card.hass,language:'en',locale:{language:'en'},states:{...card.hass.states,
        [mapped.power]:{state:'3.7',attributes:{unit_of_measurement:'kW'}},
        [mapped.mode]:{state:'night',attributes:{options:['night','day']}},
        [mapped.max_current]:{state:'12',attributes:{min:6,max:16,step:1}},
        [mapped.charge_switch]:{state:'off',attributes:{}}}};
      window.fail=false;window.calls=[];window.mapped=mapped;
      card.setConfig({ev:mapped});card._setPage('ev');
    });
    assert.equal(await page.locator('#pgEV [data-key]').count(),0);
    assert.match(await page.textContent('#evPower'),/3,70kW/);
    await page.evaluate(()=>{card.setConfig({ev:{...mapped,controls:true}});card._setPage('ev')});
    await page.click('#evMax [data-dir="-1"]');
    await page.click('#evSwitch button');
    await page.selectOption('#evMode select','day');
    assert.deepEqual(await page.evaluate(()=>calls.map(x=>x.slice(0,2))),[['input_number','set_value'],['input_boolean','turn_on'],['input_select','select_option']]);
    await page.evaluate(()=>card.setConfig({ev:{...ev,enabled:false}}));
    assert.equal(await page.locator('#pgEV').count(),0);
    if(!phone){
      await page.addScriptTag({path:'dev/fake-ha-form.js'});
      await page.evaluate(()=>{
        window.editor=document.createElement('oriel-shell-editor');editor.hass=card.hass;
        editor.setConfig({type:'custom:oriel-shell'});
        editor.addEventListener('config-changed',e=>window.saved=e.detail.config);
        card.replaceWith(editor);
      });
      const section=page.locator('.sec').filter({hasText:'EV · Elektroauto'});
      await section.locator('.ad').click();await page.click('.dlg .ok');
      assert.equal(await page.evaluate(()=>saved.ev.power),ev.power);
      assert.equal(await page.evaluate(()=>saved.ev.controls),undefined);
      await section.locator('.tg').click();
      const f=section.locator('input[data-name=power]');
      await f.fill('sensor.custom_meter');await f.dispatchEvent('change');
      assert.equal(await page.evaluate(()=>saved.ev.power),'sensor.custom_meter');
    }
    console.log('EV OK at',width,height);
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
